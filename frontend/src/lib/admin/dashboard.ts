import { getLowStockItems, type LowStockItem } from "@/src/lib/admin/inventory";
import { createAdminClient } from "@/src/lib/supabase/admin";
import { createClient } from "@/src/lib/supabase/server";

/**
 * Admin pages read data across all users. The service-role client is used when
 * it is configured (callers must already have passed requireRole("admin")),
 * otherwise the signed-in admin's own client is used and RLS decides.
 */
export async function getAdminReader() {
  try {
    return { client: createAdminClient(), elevated: true as const };
  } catch {
    return { client: await createClient(), elevated: false as const };
  }
}

/** Orders in these states never turned into money. */
const NON_REVENUE_STATUSES = new Set(["pending_payment", "cancelled", "refunded"]);

export function isRevenueStatus(status: string) {
  return !NON_REVENUE_STATUSES.has(status);
}

type OrderRow = {
  id: string;
  order_number: string;
  buyer_id: string;
  status: string;
  payment_status: string | null;
  grand_total: number | string | null;
  created_at: string;
};

export type DashboardOrder = {
  id: string;
  orderNumber: string;
  customer: string;
  status: string;
  paymentStatus: string;
  total: number;
  createdAt: string;
};

export type DailyRevenue = { date: string; label: string; revenue: number; orders: number };

export type DashboardData = {
  metrics: {
    revenue: number;
    revenue30d: number;
    revenuePrev30d: number;
    orders: number;
    orders30d: number;
    openOrders: number;
    averageOrder: number;
    activeProducts: number;
    totalProducts: number;
    categories: number;
    customers: number | null;
    openInquiries: number;
    lowStock: number;
  };
  daily: DailyRevenue[];
  statusBreakdown: { status: string; count: number }[];
  recentOrders: DashboardOrder[];
  lowStockItems: LowStockItem[];
  errors: string[];
};

const OPEN_ORDER_STATUSES = new Set([
  "placed",
  "confirmed",
  "processing",
  "packed",
  "shipped",
  "out_for_delivery",
]);

function toNumber(value: number | string | null | undefined) {
  const parsed = typeof value === "string" ? Number.parseFloat(value) : value ?? 0;
  return Number.isFinite(parsed) ? (parsed as number) : 0;
}

function dayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

export async function getBuyerNames(
  client: Awaited<ReturnType<typeof getAdminReader>>["client"],
  buyerIds: string[],
) {
  const names = new Map<string, string>();
  const unique = [...new Set(buyerIds)].filter(Boolean);

  if (unique.length === 0) return names;

  const { data } = await client
    .from("profiles")
    .select("id, full_name, email")
    .in("id", unique);

  for (const row of (data ?? []) as { id: string; full_name: string | null; email: string | null }[]) {
    names.set(row.id, row.full_name || row.email || "Customer");
  }

  return names;
}

export async function getDashboardData(): Promise<DashboardData> {
  const { client, elevated } = await getAdminReader();
  const errors: string[] = [];

  const [ordersResult, productsResult, activeProductsResult, categoriesResult, customersResult, inquiriesResult, lowStock] =
    await Promise.all([
      client
        .from("orders")
        .select("id, order_number, buyer_id, status, payment_status, grand_total, created_at")
        .order("created_at", { ascending: false })
        .limit(2000),
      client.from("products").select("id", { count: "exact", head: true }),
      client.from("products").select("id", { count: "exact", head: true }).eq("status", "active"),
      client.from("categories").select("id", { count: "exact", head: true }),
      elevated
        ? client.from("profiles").select("id", { count: "exact", head: true })
        : Promise.resolve({ count: null, error: null }),
      client
        .from("contact_inquiries")
        .select("id", { count: "exact", head: true })
        .in("status", ["open", "in_progress"]),
      getLowStockItems({ page: 1 }),
    ]);

  if (ordersResult.error) errors.push(`Orders: ${ordersResult.error.message}`);
  if (lowStock.error) errors.push(`Inventory: ${lowStock.error}`);

  const orders = (ordersResult.data ?? []) as OrderRow[];
  const now = new Date();
  const dayMs = 24 * 60 * 60 * 1000;
  const thirtyDaysAgo = now.getTime() - 30 * dayMs;
  const sixtyDaysAgo = now.getTime() - 60 * dayMs;

  let revenue = 0;
  let revenue30d = 0;
  let revenuePrev30d = 0;
  let revenueOrders = 0;
  let orders30d = 0;
  let openOrders = 0;
  const statusCounts = new Map<string, number>();

  // Last 14 days, oldest first.
  const daily: DailyRevenue[] = [];
  const dailyIndex = new Map<string, DailyRevenue>();
  for (let i = 13; i >= 0; i -= 1) {
    const date = new Date(now.getTime() - i * dayMs);
    const entry = {
      date: dayKey(date),
      label: date.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      revenue: 0,
      orders: 0,
    };
    daily.push(entry);
    dailyIndex.set(entry.date, entry);
  }

  for (const order of orders) {
    const created = new Date(order.created_at).getTime();
    const total = toNumber(order.grand_total);
    statusCounts.set(order.status, (statusCounts.get(order.status) ?? 0) + 1);

    if (created >= thirtyDaysAgo) orders30d += 1;
    if (OPEN_ORDER_STATUSES.has(order.status)) openOrders += 1;

    const day = dailyIndex.get(dayKey(new Date(order.created_at)));
    if (day) day.orders += 1;

    if (!isRevenueStatus(order.status)) continue;

    revenue += total;
    revenueOrders += 1;
    if (created >= thirtyDaysAgo) revenue30d += total;
    else if (created >= sixtyDaysAgo) revenuePrev30d += total;
    if (day) day.revenue += total;
  }

  const recent = orders.slice(0, 6);
  const names = await getBuyerNames(
    client,
    recent.map((order) => order.buyer_id),
  );

  return {
    metrics: {
      revenue,
      revenue30d,
      revenuePrev30d,
      orders: orders.length,
      orders30d,
      openOrders,
      averageOrder: revenueOrders > 0 ? revenue / revenueOrders : 0,
      activeProducts: activeProductsResult.count ?? 0,
      totalProducts: productsResult.count ?? 0,
      categories: categoriesResult.count ?? 0,
      customers: customersResult.count ?? null,
      openInquiries: inquiriesResult.count ?? 0,
      lowStock: lowStock.totalCount,
    },
    daily,
    statusBreakdown: [...statusCounts.entries()]
      .map(([status, count]) => ({ status, count }))
      .sort((a, b) => b.count - a.count),
    recentOrders: recent.map((order) => ({
      id: order.id,
      orderNumber: order.order_number,
      customer: names.get(order.buyer_id) ?? "Customer",
      status: order.status,
      paymentStatus: order.payment_status ?? "unpaid",
      total: toNumber(order.grand_total),
      createdAt: order.created_at,
    })),
    lowStockItems: lowStock.items.slice(0, 5),
    errors,
  };
}

export type ReportsData = {
  monthly: { key: string; label: string; revenue: number; orders: number }[];
  topProducts: { name: string; sku: string; quantity: number; revenue: number }[];
  statusBreakdown: { status: string; count: number }[];
  totals: { revenue: number; orders: number; averageOrder: number; itemsSold: number };
  errors: string[];
};

export async function getReportsData(): Promise<ReportsData> {
  const { client } = await getAdminReader();
  const errors: string[] = [];
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - 11, 1);

  const ordersResult = await client
    .from("orders")
    .select("id, status, grand_total, created_at")
    .gte("created_at", start.toISOString())
    .order("created_at", { ascending: false })
    .limit(5000);

  if (ordersResult.error) errors.push(`Orders: ${ordersResult.error.message}`);

  const orders = (ordersResult.data ?? []) as Pick<OrderRow, "id" | "status" | "grand_total" | "created_at">[];

  const monthly: ReportsData["monthly"] = [];
  const monthIndex = new Map<string, ReportsData["monthly"][number]>();
  for (let i = 0; i < 12; i += 1) {
    const date = new Date(start.getFullYear(), start.getMonth() + i, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const entry = {
      key,
      label: date.toLocaleDateString("en-IN", { month: "short", year: "2-digit" }),
      revenue: 0,
      orders: 0,
    };
    monthly.push(entry);
    monthIndex.set(key, entry);
  }

  const statusCounts = new Map<string, number>();
  const revenueOrderIds: string[] = [];
  let revenue = 0;

  for (const order of orders) {
    statusCounts.set(order.status, (statusCounts.get(order.status) ?? 0) + 1);
    if (!isRevenueStatus(order.status)) continue;

    const created = new Date(order.created_at);
    const key = `${created.getFullYear()}-${String(created.getMonth() + 1).padStart(2, "0")}`;
    const month = monthIndex.get(key);
    const total = toNumber(order.grand_total);

    revenue += total;
    revenueOrderIds.push(order.id);
    if (month) {
      month.revenue += total;
      month.orders += 1;
    }
  }

  const productTotals = new Map<string, ReportsData["topProducts"][number]>();
  let itemsSold = 0;

  // Query items in chunks so the `in` filter stays a reasonable URL length.
  for (let i = 0; i < revenueOrderIds.length; i += 150) {
    const chunk = revenueOrderIds.slice(i, i + 150);
    const { data, error } = await client
      .from("order_items")
      .select("product_name_snapshot, sku_snapshot, quantity, line_total")
      .in("order_id", chunk);

    if (error) {
      errors.push(`Order items: ${error.message}`);
      break;
    }

    for (const item of (data ?? []) as {
      product_name_snapshot: string;
      sku_snapshot: string;
      quantity: number;
      line_total: number | string;
    }[]) {
      const key = item.sku_snapshot || item.product_name_snapshot;
      const entry = productTotals.get(key) ?? {
        name: item.product_name_snapshot,
        sku: item.sku_snapshot,
        quantity: 0,
        revenue: 0,
      };
      entry.quantity += item.quantity;
      entry.revenue += toNumber(item.line_total);
      itemsSold += item.quantity;
      productTotals.set(key, entry);
    }
  }

  return {
    monthly,
    topProducts: [...productTotals.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 10),
    statusBreakdown: [...statusCounts.entries()]
      .map(([status, count]) => ({ status, count }))
      .sort((a, b) => b.count - a.count),
    totals: {
      revenue,
      orders: revenueOrderIds.length,
      averageOrder: revenueOrderIds.length ? revenue / revenueOrderIds.length : 0,
      itemsSold,
    },
    errors,
  };
}
