import { ORDER_STATUS_OPTIONS, type OrderStatus } from "@/src/lib/orders/types";
import { createClient } from "@/src/lib/supabase/server";

export type AdminOrderListItem = {
  id: string;
  orderNumber: string;
  buyerId: string;
  status: string;
  grandTotal: number;
  createdAt: string;
};

type OrderRecord = {
  id: string;
  order_number: string;
  buyer_id: string;
  status: string;
  grand_total: number;
  created_at: string;
};

export type AdminOrderItem = {
  id: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export type AdminOrderDetail = {
  id: string;
  orderNumber: string;
  buyerId: string;
  status: string;
  paymentStatus: string;
  currency: string;
  subtotal: number;
  taxTotal: number;
  shippingTotal: number;
  grandTotal: number;
  createdAt: string;
  items: AdminOrderItem[];
};

type OrderDetailRecord = {
  id: string;
  order_number: string;
  buyer_id: string;
  status: string;
  payment_status: string | null;
  currency: string;
  subtotal: number;
  tax_total: number;
  shipping_total: number;
  grand_total: number;
  created_at: string;
};

type OrderItemRecord = {
  id: string;
  product_name_snapshot: string;
  sku_snapshot: string;
  quantity: number;
  unit_price: number;
  line_total: number;
};

export async function getAdminOrders(): Promise<{
  orders: AdminOrderListItem[];
  error: string | null;
}> {
  return getAdminOrdersFiltered({ search: "", status: "" });
}

export async function getAdminOrderById(orderId: string): Promise<{
  order: AdminOrderDetail | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data: order, error } = await supabase
    .from("orders")
    .select(
      "id, order_number, buyer_id, status, payment_status, currency, subtotal, tax_total, shipping_total, grand_total, created_at",
    )
    .eq("id", orderId)
    .maybeSingle()
    .returns<OrderDetailRecord | null>();

  if (error) {
    return { order: null, error: error.message };
  }

  if (!order) {
    return { order: null, error: null };
  }

  const { data: items, error: itemsError } = await supabase
    .from("order_items")
    .select("id, product_name_snapshot, sku_snapshot, quantity, unit_price, line_total")
    .eq("order_id", order.id)
    .returns<OrderItemRecord[]>();

  if (itemsError) {
    return { order: null, error: itemsError.message };
  }

  return {
    order: {
      id: order.id,
      orderNumber: order.order_number,
      buyerId: order.buyer_id,
      status: order.status,
      paymentStatus: order.payment_status ?? "unpaid",
      currency: order.currency,
      subtotal: order.subtotal,
      taxTotal: order.tax_total,
      shippingTotal: order.shipping_total,
      grandTotal: order.grand_total,
      createdAt: order.created_at,
      items: (items ?? []).map((item) => ({
        id: item.id,
        productName: item.product_name_snapshot,
        sku: item.sku_snapshot,
        quantity: item.quantity,
        unitPrice: item.unit_price,
        lineTotal: item.line_total,
      })),
    },
    error: null,
  };
}

export async function getAdminOrdersFiltered({
  search,
  status,
}: {
  search: string;
  status: string;
}): Promise<{
  orders: AdminOrderListItem[];
  error: string | null;
}> {
  const supabase = await createClient();
  const normalizedSearch = search.trim();
  let query = supabase
    .from("orders")
    .select("id, order_number, buyer_id, status, grand_total, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (normalizedSearch) {
    query = query.ilike("order_number", `%${normalizedSearch}%`);
  }

  if (ORDER_STATUS_OPTIONS.includes(status as OrderStatus)) {
    query = query.eq("status", status);
  }

  const { data: orders, error } = await query.returns<OrderRecord[]>();

  if (error) {
    return { orders: [], error: error.message };
  }

  return {
    orders: (orders ?? []).map((order) => ({
      id: order.id,
      orderNumber: order.order_number,
      buyerId: order.buyer_id,
      status: order.status,
      grandTotal: order.grand_total,
      createdAt: order.created_at,
    })),
    error: null,
  };
}
