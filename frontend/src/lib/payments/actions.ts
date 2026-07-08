"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/src/lib/supabase/server";
import { createAdminClient } from "@/src/lib/supabase/admin";
import { getCheckoutData } from "@/src/lib/checkout/checkout";
import {
  createRazorpayOrder,
  getPublicRazorpayKeyId,
  verifyPaymentSignature,
} from "./razorpay";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type CreatePaymentOrderResult =
  | {
      status: "success";
      razorpayOrderId: string;
      keyId: string;
      amount: number; // in paise
      currency: string;
      buyerName: string;
      buyerEmail: string;
      buyerPhone: string;
    }
  | { status: "error"; message: string };

export type VerifyPaymentResult =
  | { status: "success"; orderId: string }
  | { status: "error"; message: string };

async function getCurrentUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    return { user: null, error: "Sign in to continue checkout." as const };
  }
  return { user: data.user, error: null };
}

export async function createPaymentOrderAction(
  addressId: string,
): Promise<CreatePaymentOrderResult> {
  const { user, error: authError } = await getCurrentUser();
  if (!user) {
    return { status: "error", message: authError };
  }

  if (!UUID_PATTERN.test(addressId)) {
    return { status: "error", message: "Select a shipping address." };
  }

  const supabase = await createClient();

  const { data: address } = await supabase
    .from("addresses")
    .select("id")
    .eq("id", addressId)
    .eq("user_id", user.id)
    .eq("type", "shipping")
    .maybeSingle();

  if (!address) {
    return { status: "error", message: "Select a valid shipping address." };
  }

  const checkout = await getCheckoutData(user.id);

  if (checkout.cart.items.length === 0) {
    return { status: "error", message: "Your cart is empty." };
  }

  const grandTotal = checkout.totals.grandTotal;
  if (!grandTotal || grandTotal <= 0) {
    return { status: "error", message: "Your cart does not contain purchasable items." };
  }

  const amountInPaise = Math.round(grandTotal * 100);

  let razorpayOrder;
  try {
    razorpayOrder = await createRazorpayOrder(amountInPaise, `hmart-${user.id.slice(0, 8)}-${Date.now()}`);
  } catch (err) {
    return {
      status: "error",
      message: err instanceof Error ? err.message : "Unable to start payment.",
    };
  }

  const { error: insertError } = await supabase.from("payments").insert({
    buyer_id: user.id,
    address_id: addressId,
    razorpay_order_id: razorpayOrder.id,
    amount: grandTotal,
    currency: "INR",
    status: "pending",
  });

  if (insertError) {
    return { status: "error", message: insertError.message };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, phone")
    .eq("id", user.id)
    .maybeSingle();

  return {
    status: "success",
    razorpayOrderId: razorpayOrder.id,
    keyId: getPublicRazorpayKeyId(),
    amount: amountInPaise,
    currency: "INR",
    buyerName: profile?.full_name ?? "",
    buyerEmail: user.email ?? "",
    buyerPhone: profile?.phone ?? "",
  };
}

export async function verifyPaymentAction(input: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): Promise<VerifyPaymentResult> {
  const { user, error: authError } = await getCurrentUser();
  if (!user) {
    return { status: "error", message: authError };
  }

  const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = input;

  if (!verifyPaymentSignature(razorpayOrderId, razorpayPaymentId, razorpaySignature)) {
    return { status: "error", message: "Payment verification failed." };
  }

  // Reads/writes on payments go through the service-role client: buyers have no
  // UPDATE policy on payments (they must not be able to flip their own status).
  const admin = createAdminClient();

  const { data: payment } = await admin
    .from("payments")
    .select("id, buyer_id, address_id, order_id, status")
    .eq("razorpay_order_id", razorpayOrderId)
    .maybeSingle();

  if (!payment || payment.buyer_id !== user.id) {
    return { status: "error", message: "Payment record not found." };
  }

  // Idempotency: order already created (e.g. webhook won the race).
  if (payment.order_id) {
    return { status: "success", orderId: payment.order_id };
  }

  // The order must be created as the buyer — the RPC relies on auth.uid() to
  // reserve inventory and convert the cart.
  const supabase = await createClient();
  const { data: orderId, error: rpcError } = await supabase
    .rpc("create_order_from_cart", { p_address_id: payment.address_id })
    .returns<string>();

  if (rpcError || !orderId) {
    // Payment succeeded but the order could not be created (e.g. stock ran out).
    // Flag the payment captured without an order so an admin can refund it.
    await admin
      .from("payments")
      .update({
        razorpay_payment_id: razorpayPaymentId,
        razorpay_signature: razorpaySignature,
        status: "captured",
        updated_at: new Date().toISOString(),
      })
      .eq("id", payment.id);

    return {
      status: "error",
      message:
        rpcError?.message ??
        "Payment received but the order could not be completed. Our team will contact you.",
    };
  }

  await admin
    .from("payments")
    .update({
      order_id: orderId,
      razorpay_payment_id: razorpayPaymentId,
      razorpay_signature: razorpaySignature,
      status: "captured",
      updated_at: new Date().toISOString(),
    })
    .eq("id", payment.id);

  await admin
    .from("orders")
    .update({ status: "confirmed", payment_status: "paid", updated_at: new Date().toISOString() })
    .eq("id", orderId)
    .eq("buyer_id", user.id);

  revalidatePath("/orders");
  revalidatePath("/admin/orders");

  return { status: "success", orderId: orderId as string };
}
