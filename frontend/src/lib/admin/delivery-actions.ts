"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/src/lib/supabase/admin";

export type AssignDeliveryActionState = {
  status: "idle" | "success" | "error";
  message: string;
};

export const initialAssignDeliveryActionState: AssignDeliveryActionState = {
  status: "idle",
  message: "",
};

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{12}$/i;

function getStringValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function generateTrackingNumber() {
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `HMD-${Date.now().toString(36).toUpperCase()}-${random}`;
}

export async function assignDeliveryPartnerAction(
  _previousState: AssignDeliveryActionState,
  formData: FormData,
): Promise<AssignDeliveryActionState> {
  const orderId = getStringValue(formData, "orderId");
  const partnerId = getStringValue(formData, "partnerId");

  if (!UUID_PATTERN.test(orderId)) {
    return { status: "error", message: "Invalid order id." };
  }

  if (!UUID_PATTERN.test(partnerId)) {
    return { status: "error", message: "Select a delivery partner." };
  }

  const supabase = createAdminClient();

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("id, payment_status")
    .eq("id", orderId)
    .maybeSingle<{ id: string; payment_status: string | null }>();

  if (orderError) {
    return { status: "error", message: orderError.message };
  }

  if (!order) {
    return { status: "error", message: "Order not found." };
  }

  if (order.payment_status !== "paid") {
    return {
      status: "error",
      message: "Only paid orders can be assigned to a delivery partner.",
    };
  }

  const now = new Date().toISOString();

  const { error: deliveryError } = await supabase.from("deliveries").upsert(
    {
      order_id: orderId,
      partner_id: partnerId,
      status: "assigned",
      tracking_number: generateTrackingNumber(),
      assigned_at: now,
      updated_at: now,
    },
    { onConflict: "order_id" },
  );

  if (deliveryError) {
    return { status: "error", message: deliveryError.message };
  }

  const { error: statusError } = await supabase
    .from("orders")
    .update({ status: "processing", updated_at: now })
    .eq("id", orderId);

  if (statusError) {
    return { status: "error", message: statusError.message };
  }

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);

  return { status: "success", message: "Delivery partner assigned." };
}
