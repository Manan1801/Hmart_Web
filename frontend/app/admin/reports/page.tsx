import { AdminPageHeader } from "@/src/components/admin/admin-page-header";
import {
  EmptyState,
  Notice,
  Panel,
  StatCard,
  adminRowClass,
  adminTableClass,
  adminTdClass,
  adminThClass,
  adminTheadClass,
  formatINR,
  formatNumber,
  humanize,
} from "@/src/components/admin/admin-ui";
import { getReportsData } from "@/src/lib/admin/dashboard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Reports" };

export default async function AdminReportsPage() {
  const data = await getReportsData();
  const maxMonthly = Math.max(...data.monthly.map((month) => month.revenue), 1);
  const maxProduct = Math.max(...data.topProducts.map((product) => product.revenue), 1);
  const totalStatus = data.statusBreakdown.reduce((sum, item) => sum + item.count, 0) || 1;

  return (
    <>
      <AdminPageHeader
        description="Sales performance for the last 12 months. Cancelled, refunded and unpaid orders are excluded from revenue."
        eyebrow="Overview"
        title="Reports"
      />

      {data.errors.length ? <Notice>Some data could not be loaded: {data.errors.join(" · ")}</Notice> : null}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard detail="Last 12 months" icon="rupee" label="Revenue" value={formatINR(data.totals.revenue, true)} />
        <StatCard detail="Paid orders" icon="orders" label="Orders" tone="sky" value={formatNumber(data.totals.orders)} />
        <StatCard detail="Per paid order" icon="reports" label="Average order" tone="violet" value={formatINR(Math.round(data.totals.averageOrder))} />
        <StatCard detail="Units across all orders" icon="products" label="Items sold" tone="amber" value={formatNumber(data.totals.itemsSold)} />
      </section>

      <Panel className="mt-6" description="Revenue by month" title="Monthly revenue">
        <div className="overflow-x-auto px-5 pb-5 pt-6">
          <div className="flex h-60 min-w-[560px] items-end gap-3">
            {data.monthly.map((month) => (
              <div className="group relative flex h-full flex-1 flex-col justify-end" key={month.key}>
                <div className="pointer-events-none absolute -top-2 left-1/2 z-10 hidden -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-zinc-900 px-2.5 py-1.5 text-xs text-white shadow-lg group-hover:block">
                  <p className="font-semibold">{formatINR(month.revenue)}</p>
                  <p className="text-zinc-300">{month.orders} orders</p>
                </div>
                <div
                  className={`w-full rounded-t-lg ${month.revenue > 0 ? "bg-gradient-to-t from-green-600 to-emerald-400" : "bg-zinc-100"}`}
                  style={{ height: `${Math.max((month.revenue / maxMonthly) * 100, month.revenue > 0 ? 3 : 1.5)}%` }}
                />
                <span className="mt-2 text-center text-[11px] text-zinc-500">{month.label}</span>
              </div>
            ))}
          </div>
        </div>
      </Panel>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel description="By revenue, last 12 months" title="Top products">
          {data.topProducts.length ? (
            <div className="overflow-x-auto">
              <table className={adminTableClass}>
                <thead className={adminTheadClass}>
                  <tr>
                    <th className={adminThClass}>Product</th>
                    <th className={`${adminThClass} text-right`}>Units</th>
                    <th className={`${adminThClass} w-1/3`}>Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {data.topProducts.map((product, index) => (
                    <tr className={adminRowClass} key={product.sku || product.name}>
                      <td className={adminTdClass}>
                        <div className="flex items-center gap-3">
                          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-xs font-semibold text-zinc-600">
                            {index + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-zinc-950">{product.name}</p>
                            <p className="text-xs text-zinc-500">{product.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className={`${adminTdClass} text-right`}>{formatNumber(product.quantity)}</td>
                      <td className={adminTdClass}>
                        <p className="font-medium text-zinc-950">{formatINR(product.revenue)}</p>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-zinc-100">
                          <div className="h-full rounded-full bg-green-500" style={{ width: `${(product.revenue / maxProduct) * 100}%` }} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState description="Best sellers will appear once orders are paid." title="No sales yet" />
          )}
        </Panel>

        <Panel description="All orders, last 12 months" title="Order status">
          {data.statusBreakdown.length ? (
            <ul className="space-y-3.5 p-5">
              {data.statusBreakdown.map((item) => (
                <li key={item.status}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-zinc-700">{humanize(item.status)}</span>
                    <span className="text-zinc-500">
                      <span className="font-medium text-zinc-950">{formatNumber(item.count)}</span> ·{" "}
                      {((item.count / totalStatus) * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-zinc-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-600"
                      style={{ width: `${(item.count / totalStatus) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState description="No orders in the last 12 months." icon="orders" title="Nothing to show" />
          )}
        </Panel>
      </div>
    </>
  );
}
