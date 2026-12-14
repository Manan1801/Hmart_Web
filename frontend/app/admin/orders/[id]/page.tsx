import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminPageHeader } from "@/src/components/admin/admin-page-header";
import { AssignDeliveryForm } from "@/src/components/admin/orders/assign-delivery-form";
import { OrderStatusForm } from "@/src/components/admin/orders/order-status-form";
import { getAdminOrderById } from "@/src/lib/admin/orders";
import { getDeliveryPartners, getOrderDelivery } from "@/src/lib/admin/delivery";
import { formatCurrency } from "@/src/lib/storefront/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order details",
  description: "Review an order, its payment status, and assign delivery.",
};

type AdminOrderDetailPageProps = {
  params: Promise<{ id: string }>;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatStatus(value: string) {
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default async function AdminOrderDetailPage({
  params,
}: AdminOrderDetailPageProps) {
  const { id } = await params;
  const { order, error } = await getAdminOrderById(id);

  if (error) {
    return (
      <>
        <AdminPageHeader description="Order detail" title="Order" />
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-900">
          <h2 className="text-base font-semibold">Unable to load order</h2>
          <p className="mt-2 text-sm leading-6">{error}</p>
        </div>
      </>
    );
  }

  if (!order) {
    notFound();
  }

  const [partners, delivery] = await Promise.all([
    getDeliveryPartners(),
    getOrderDelivery(order.id),
  ]);

  const isPaid = order.paymentStatus === "paid";

  return (
    <>
      <AdminPageHeader
        description={`Placed ${formatDate(order.createdAt)}`}
        title={order.orderNumber}
      />

      <nav className="mb-6 text-sm text-zinc-500">
        <Link className="hover:text-green-700" href="/admin/orders">
          Orders
        </Link>
        <span className="mx-2">/</span>
        <span className="text-zinc-950">{order.orderNumber}</span>
      </nav>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="space-y-6">
          <div className="flex flex-wrap gap-3">
            <span className="rounded-full bg-zinc-100 px-3 py-1 text-sm font-medium text-zinc-700">
              Order: {formatStatus(order.status)}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-sm font-medium ${
                isPaid
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              Payment: {formatStatus(order.paymentStatus)}
            </span>
          </div>

          <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <div className="border-b border-zinc-200 px-5 py-4">
              <h2 className="text-lg font-semibold text-zinc-950">Items</h2>
            </div>
            <div className="divide-y divide-zinc-100">
              {order.items.map((item) => (
                <article className="flex justify-between gap-4 p-5" key={item.id}>
                  <div>
                    <h3 className="font-medium text-zinc-950">{item.productName}</h3>
                    <p className="mt-1 text-sm text-zinc-600">
                      {item.sku} · Qty {item.quantity} × {formatCurrency(item.unitPrice)}
                    </p>
                  </div>
                  <p className="font-semibold text-zinc-950">
                    {formatCurrency(item.lineTotal)}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-5">
            <h2 className="text-lg font-semibold text-zinc-950">Update order status</h2>
            <div className="mt-4">
              <OrderStatusForm orderId={order.id} status={order.status} />
            </div>
          </div>
        </section>

        <aside className="space-y-6">
          <div className="rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-5">
            <h2 className="text-lg font-semibold text-zinc-950">Totals</h2>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-zinc-600">Subtotal</dt>
                <dd className="font-medium text-zinc-950">
                  {formatCurrency(order.subtotal)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-zinc-600">Tax</dt>
                <dd className="font-medium text-zinc-950">
                  {formatCurrency(order.taxTotal)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-zinc-600">Shipping</dt>
                <dd className="font-medium text-zinc-950">
                  {formatCurrency(order.shippingTotal)}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-zinc-200 pt-3">
                <dt className="font-semibold text-zinc-950">Grand total</dt>
                <dd className="font-semibold text-zinc-950">
                  {formatCurrency(order.grandTotal)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-5">
            <h2 className="text-lg font-semibold text-zinc-950">Delivery</h2>
            {delivery ? (
              <div className="mt-3 space-y-1 text-sm text-zinc-600">
                <p>
                  Status:{" "}
                  <span className="font-medium text-zinc-950">
                    {formatStatus(delivery.status)}
                  </span>
                </p>
                {delivery.trackingNumber ? (
                  <p>
                    Tracking:{" "}
                    <span className="font-medium text-zinc-950">
                      {delivery.trackingNumber}
                    </span>
                  </p>
                ) : null}
                <p>Assigned {formatDate(delivery.assignedAt)}</p>
              </div>
            ) : (
              <p className="mt-3 text-sm text-zinc-600">Not yet assigned.</p>
            )}
            <div className="mt-4">
              <AssignDeliveryForm
                currentPartnerId={delivery?.partnerId}
                disabled={!isPaid}
                orderId={order.id}
                partners={partners}
              />
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
