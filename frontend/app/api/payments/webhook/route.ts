import { type NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/src/lib/supabase/admin";
import { verifyWebhookSignature } from "@/src/lib/payments/razorpay";

export const dynamic = "force-dynamic";

/**
 * Razorpay payment webhook. Acts as a reliability backstop for the client-side
 * verify flow: if a buyer pays but never returns to the tab, `payment.captured`
 * still creates the order here. Idempotent on payments.order_id.
 */
export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature") ?? "";

  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  }

  let event: {
    event?: string;
    payload?: { payment?: { entity?: { id?: string; order_id?: string } } };
  };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }

  const paymentEntity = event.payload?.payment?.entity;
  const razorpayOrderId = paymentEntity?.order_id;
  const razorpayPaymentId = paymentEntity?.id;

  if (!razorpayOrderId) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const supabase = createAdminClient();

  const { data: payment } = await supabase
    .from("payments")
    .select("id, buyer_id, address_id, order_id, status")
    .eq("razorpay_order_id", razorpayOrderId)
    .maybeSingle();

  if (!payment) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  if (event.event === "payment.failed") {
    if (!payment.order_id && payment.status !== "captured") {
      await supabase
        .from("payments")
        .update({ status: "failed", razorpay_payment_id: razorpayPaymentId, updated_at: new Date().toISOString() })
        .eq("id", payment.id);
    }
    return NextResponse.json({ ok: true });
  }

  if (event.event === "payment.captured") {
    // Already reconciled by the client verify flow.
    if (payment.order_id) {
      return NextResponse.json({ ok: true, alreadyProcessed: true });
    }

    const { data: orderId, error: rpcError } = await supabase
      .rpc("create_order_from_cart_for_user", {
        p_user_id: payment.buyer_id,
        p_address_id: payment.address_id,
      })
      .returns<string>();

    if (rpcError || !orderId) {
      // Captured but order creation failed — mark captured, leave order_id null for manual refund.
      await supabase
        .from("payments")
        .update({ status: "captured", razorpay_payment_id: razorpayPaymentId, updated_at: new Date().toISOString() })
        .eq("id", payment.id);
      return NextResponse.json({ ok: true, orderCreated: false });
    }

    await supabase
      .from("payments")
      .update({
        order_id: orderId,
        razorpay_payment_id: razorpayPaymentId,
        status: "captured",
        updated_at: new Date().toISOString(),
      })
      .eq("id", payment.id);

    await supabase
      .from("orders")
      .update({ status: "confirmed", payment_status: "paid", updated_at: new Date().toISOString() })
      .eq("id", orderId);

    return NextResponse.json({ ok: true, orderCreated: true });
  }

  return NextResponse.json({ ok: true, ignored: true });
}
