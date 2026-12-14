import Link from "next/link";
import { AdminIcon, type AdminIconName } from "@/src/components/admin/admin-icons";
import { AdminPageHeader } from "@/src/components/admin/admin-page-header";
import {
  EmptyState,
  Notice,
  Panel,
  PanelLink,
  StatCard,
  StatusBadge,
  adminRowClass,
  adminTableClass,
  adminTdClass,
  adminThClass,
  adminTheadClass,
  formatDateTime,
  formatINR,
  formatNumber,
  humanize,
} from "@/src/components/admin/admin-ui";
import { getDashboardData } from "@/src/lib/admin/dashboard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard" };

const quickActions: { label: string; description: string; href: string; icon: AdminIconName }[] = [
  { label: "Add product", description: "Create a new catalog item", href: "/admin/products?new=1#create-product", icon: "plus" },
  { label: "Manage categories", description: "Departments and images", href: "/admin/categories", icon: "categories" },
  { label: "Update stock", description: "Adjust inventory levels", href: "/admin/inventory", icon: "inventory" },
  { label: "Reply to inquiries", description: "Customer messages", href: "/admin/inquiries", icon: "inquiries" },
];

function greeting() {
  const hour = Number(
    new Intl.DateTimeFormat("en-IN", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date()),
  );
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default async function AdminDashboardPage() {
  const data = await getDashboardData();
  const { metrics } = data;
  const trend =
    metrics.revenuePrev30d > 0
      ? { value: ((metrics.revenue30d - metrics.revenuePrev30d) / metrics.revenuePrev30d) * 100, label: "vs previous 30 days" }
      : null;
  const maxDaily = Math.max(...data.daily.map((day) => day.revenue), 1);
  const revenue14d = data.daily.reduce((sum, day) => sum + day.revenue, 0);
  const orders14d = data.daily.reduce((sum, day) => sum + day.orders, 0);
  const totalStatus = data.statusBreakdown.reduce((sum, item) => sum + item.count, 0) || 1;

  return (
    <>
      <AdminPageHeader
        actions={
          <>
            <Link
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 hover:border-zinc-300"
              href="/admin/reports"
            >
              <AdminIcon className="size-4" name="reports" />
              Reports
            </Link>
            <Link
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-green-700 px-4 text-sm font-semibold text-white shadow-sm hover:bg-green-800"
              href="/admin/products?new=1#create-product"
            >
              <AdminIcon className="size-4" name="plus" />
              Add product
            </Link>
          </>
        }
        description={
          metrics.openInquiries
            ? `Here's what's happening across HMART today. You have ${formatNumber(metrics.openInquiries)} open customer ${metrics.openInquiries === 1 ? "inquiry" : "inquiries"}.`
            : "Here's what's happening across HMART today."
        }
        eyebrow={new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Kolkata" })}
        title={`${greeting()} 👋`}
      />

      {data.errors.length ? (
        <Notice>Some figures could not be loaded: {data.errors.join(" · ")}</Notice>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          detail="Last 30 days"
          href="/admin/reports"
          icon="rupee"
          label="Revenue (30 days)"
          trend={trend}
          value={formatINR(metrics.revenue30d, true)}
        />
        <StatCard
          detail={`${formatNumber(metrics.orders30d)} in the last 30 days`}
          href="/admin/orders"
          icon="orders"
          label="Open orders"
          tone="sky"
          value={formatNumber(metrics.openOrders)}
        />
        <StatCard
          detail={`${formatNumber(metrics.totalProducts)} total · ${formatNumber(metrics.categories)} categories`}
          href="/admin/products"
          icon="products"
          label="Active products"
          tone="violet"
          value={formatNumber(metrics.activeProducts)}
        />
        <StatCard
          detail="Items at or below reorder level"
          href="/admin/inventory#low-stock"
          icon="alert"
          label="Low stock"
          tone={metrics.lowStock > 0 ? "amber" : "green"}
          value={formatNumber(metrics.lowStock)}
        />
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Panel
          action={
            <div className="text-right">
              <p className="text-lg font-semibold text-zinc-950">{formatINR(revenue14d, true)}</p>
              <p className="text-xs text-zinc-500">{formatNumber(orders14d)} orders</p>
            </div>
          }
          description="Paid revenue over the last 14 days"
          title="Sales"
        >
          <div className="px-5 pb-5 pt-6">
            <div className="flex h-52 items-end gap-1.5 sm:gap-2.5">
              {data.daily.map((day) => {
                const height = Math.max((day.revenue / maxDaily) * 100, day.revenue > 0 ? 4 : 1.5);
                return (
                  <div className="group relative flex h-full flex-1 flex-col justify-end" key={day.date}>
                    <div className="pointer-events-none absolute -top-2 left-1/2 z-10 hidden -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-zinc-900 px-2.5 py-1.5 text-xs text-white shadow-lg group-hover:block">
                      <p className="font-semibold">{formatINR(day.revenue)}</p>
                      <p className="text-zinc-300">
                        {day.label} · {day.orders} order{day.orders === 1 ? "" : "s"}
                      </p>
                    </div>
                    <div
                      className={`w-full rounded-t-md transition-colors ${
                        day.revenue > 0 ? "bg-green-500/80 group-hover:bg-green-600" : "bg-zinc-100"
                      }`}
                      style={{ height: `${height}%` }}
                    />
                  </div>
                );
              })}
            </div>
            <div className="mt-2 flex gap-1.5 text-[10px] text-zinc-400 sm:gap-2.5">
              {data.daily.map((day, index) => (
                <span className="flex-1 truncate text-center" key={day.date}>
                  {index % 2 === 0 ? day.label : ""}
                </span>
              ))}
            </div>
          </div>
        </Panel>

        <Panel description={`${formatNumber(metrics.orders)} orders in total`} title="Orders by status">
          {data.statusBreakdown.length ? (
            <ul className="space-y-3.5 p-5">
              {data.statusBreakdown.slice(0, 7).map((item) => (
                <li key={item.status}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-zinc-700">{humanize(item.status)}</span>
                    <span className="font-medium text-zinc-950">{formatNumber(item.count)}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-zinc-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-600"
                      style={{ width: `${(item.count / totalStatus) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
              <li className="grid grid-cols-2 gap-3 border-t border-zinc-100 pt-4 text-sm">
                <div>
                  <p className="text-zinc-500">Lifetime revenue</p>
                  <p className="mt-0.5 font-semibold text-zinc-950">{formatINR(metrics.revenue, true)}</p>
                </div>
                <div>
                  <p className="text-zinc-500">Avg. order value</p>
                  <p className="mt-0.5 font-semibold text-zinc-950">{formatINR(Math.round(metrics.averageOrder))}</p>
                </div>
              </li>
            </ul>
          ) : (
            <EmptyState description="Orders will appear here once customers check out." icon="orders" title="No orders yet" />
          )}
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Panel action={<PanelLink href="/admin/orders">View all</PanelLink>} title="Recent orders">
          {data.recentOrders.length ? (
            <div className="overflow-x-auto">
              <table className={adminTableClass}>
                <thead className={adminTheadClass}>
                  <tr>
                    <th className={adminThClass}>Order</th>
                    <th className={adminThClass}>Customer</th>
                    <th className={adminThClass}>Status</th>
                    <th className={`${adminThClass} text-right`}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentOrders.map((order) => (
                    <tr className={adminRowClass} key={order.id}>
                      <td className={adminTdClass}>
                        <Link className="font-medium text-zinc-950 hover:text-green-700" href={`/admin/orders/${order.id}`}>
                          {order.orderNumber}
                        </Link>
                        <p className="text-xs text-zinc-500">{formatDateTime(order.createdAt)}</p>
                      </td>
                      <td className={adminTdClass}>{order.customer}</td>
                      <td className={adminTdClass}>
                        <StatusBadge status={order.status} />
                      </td>
                      <td className={`${adminTdClass} text-right font-medium text-zinc-950`}>{formatINR(order.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState description="New orders will show up here." icon="orders" title="No orders yet" />
          )}
        </Panel>

        <Panel action={<PanelLink href="/admin/inventory#low-stock">Inventory</PanelLink>} title="Low stock">
          {data.lowStockItems.length ? (
            <ul className="divide-y divide-zinc-100">
              {data.lowStockItems.map((item) => {
                const pct = item.reorder_level > 0 ? Math.min(item.availableQuantity / item.reorder_level, 1) * 100 : 0;
                return (
                  <li className="px-5 py-3.5" key={item.id}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-zinc-950">{item.productName}</p>
                        <p className="text-xs text-zinc-500">
                          {item.sku} · {item.locationName}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${
                          item.availableQuantity <= 0 ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {item.availableQuantity <= 0 ? "Out of stock" : `${item.availableQuantity} left`}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-100">
                      <div
                        className={`h-full rounded-full ${item.availableQuantity <= 0 ? "bg-red-500" : "bg-amber-500"}`}
                        style={{ width: `${Math.max(pct, 3)}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState description="Everything is above its reorder level." icon="inventory" title="Stock looks healthy" />
          )}
        </Panel>
      </div>

      <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {quickActions.map((action) => (
          <Link
            className="group flex items-center gap-4 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition hover:-translate-y-0.5 hover:border-green-200 hover:shadow-md"
            href={action.href}
            key={action.label}
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700 transition-colors group-hover:bg-green-700 group-hover:text-white">
              <AdminIcon name={action.icon} />
            </span>
            <span>
              <span className="block text-sm font-semibold text-zinc-950">{action.label}</span>
              <span className="block text-xs text-zinc-500">{action.description}</span>
            </span>
          </Link>
        ))}
      </section>
    </>
  );
}
