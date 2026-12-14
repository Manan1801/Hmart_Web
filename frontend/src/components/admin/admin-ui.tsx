import Link from "next/link";
import type { ReactNode } from "react";
import { AdminIcon, type AdminIconName } from "./admin-icons";

export function formatINR(value: number, compact = false) {
  if (compact && Math.abs(value) >= 100000) {
    const lakhs = value / 100000;
    return lakhs >= 100 ? `₹${(lakhs / 100).toFixed(2)} Cr` : `₹${lakhs.toFixed(2)} L`;
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat("en-IN").format(value);
}

export function formatDateTime(value: string) {
  return new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function humanize(value: string) {
  const text = value.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const statusTones: Record<string, string> = {
  pending_payment: "bg-amber-50 text-amber-700 ring-amber-600/20",
  placed: "bg-sky-50 text-sky-700 ring-sky-600/20",
  confirmed: "bg-sky-50 text-sky-700 ring-sky-600/20",
  processing: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
  packed: "bg-violet-50 text-violet-700 ring-violet-600/20",
  shipped: "bg-cyan-50 text-cyan-700 ring-cyan-600/20",
  out_for_delivery: "bg-teal-50 text-teal-700 ring-teal-600/20",
  delivered: "bg-green-50 text-green-700 ring-green-600/20",
  paid: "bg-green-50 text-green-700 ring-green-600/20",
  active: "bg-green-50 text-green-700 ring-green-600/20",
  resolved: "bg-green-50 text-green-700 ring-green-600/20",
  open: "bg-amber-50 text-amber-700 ring-amber-600/20",
  in_progress: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
  draft: "bg-zinc-100 text-zinc-600 ring-zinc-500/20",
  inactive: "bg-zinc-100 text-zinc-600 ring-zinc-500/20",
  closed: "bg-zinc-100 text-zinc-600 ring-zinc-500/20",
  archived: "bg-zinc-100 text-zinc-600 ring-zinc-500/20",
  unpaid: "bg-zinc-100 text-zinc-600 ring-zinc-500/20",
  cancelled: "bg-red-50 text-red-700 ring-red-600/20",
  refunded: "bg-red-50 text-red-700 ring-red-600/20",
  failed: "bg-red-50 text-red-700 ring-red-600/20",
  admin: "bg-green-50 text-green-800 ring-green-600/30",
  buyer: "bg-zinc-100 text-zinc-700 ring-zinc-500/20",
  delivery_partner: "bg-sky-50 text-sky-700 ring-sky-600/20",
};

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  const tone = statusTones[status] ?? "bg-zinc-100 text-zinc-700 ring-zinc-500/20";
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${tone}`}
    >
      <span className="size-1.5 rounded-full bg-current opacity-70" />
      {label ?? humanize(status)}
    </span>
  );
}

export function Panel({
  title,
  description,
  action,
  children,
  className = "",
  padded = false,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return (
    <section
      className={`overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)] ${className}`}
    >
      {title ? (
        <div className="flex items-start justify-between gap-4 border-b border-zinc-100 px-5 py-4">
          <div>
            <h2 className="text-[15px] font-semibold text-zinc-950">{title}</h2>
            {description ? <p className="mt-0.5 text-sm text-zinc-500">{description}</p> : null}
          </div>
          {action}
        </div>
      ) : null}
      <div className={padded ? "p-5" : ""}>{children}</div>
    </section>
  );
}

export function PanelLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-green-700 hover:text-green-800"
      href={href}
    >
      {children}
      <AdminIcon className="size-4" name="arrow-right" />
    </Link>
  );
}

export function StatCard({
  label,
  value,
  detail,
  icon,
  tone = "green",
  trend,
  href,
}: {
  label: string;
  value: string;
  detail?: string;
  icon: AdminIconName;
  tone?: "green" | "sky" | "amber" | "violet" | "rose";
  trend?: { value: number; label: string } | null;
  href?: string;
}) {
  const tones = {
    green: "bg-green-50 text-green-700",
    sky: "bg-sky-50 text-sky-700",
    amber: "bg-amber-50 text-amber-700",
    violet: "bg-violet-50 text-violet-700",
    rose: "bg-rose-50 text-rose-700",
  };
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-zinc-500">{label}</p>
        <span className={`flex size-9 items-center justify-center rounded-xl ${tones[tone]}`}>
          <AdminIcon className="size-[18px]" name={icon} />
        </span>
      </div>
      <p className="mt-3 text-[26px] font-semibold leading-none tracking-tight text-zinc-950">{value}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
        {trend ? (
          <span
            className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold ${
              trend.value >= 0 ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
            }`}
          >
            <AdminIcon className="size-3" name={trend.value >= 0 ? "arrow-up" : "arrow-down"} />
            {Math.abs(trend.value).toFixed(0)}%
          </span>
        ) : null}
        <span>{trend ? trend.label : detail}</span>
      </div>
    </>
  );
  const className =
    "block rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition";

  return href ? (
    <Link className={`${className} hover:-translate-y-0.5 hover:border-green-200 hover:shadow-md`} href={href}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}

export function EmptyState({ title, description, icon = "products" }: { title: string; description: string; icon?: AdminIconName }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400">
        <AdminIcon name={icon} />
      </span>
      <p className="mt-3 text-sm font-semibold text-zinc-900">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-zinc-500">{description}</p>
    </div>
  );
}

export function Notice({ children, tone = "amber" }: { children: ReactNode; tone?: "amber" | "red" }) {
  return (
    <div
      className={`mb-6 flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm ${
        tone === "red" ? "border-red-200 bg-red-50 text-red-800" : "border-amber-200 bg-amber-50 text-amber-900"
      }`}
      role="status"
    >
      <AdminIcon className="mt-0.5 size-4 shrink-0" name="alert" />
      <div>{children}</div>
    </div>
  );
}

export const adminTableClass = "min-w-full text-sm";
export const adminTheadClass =
  "bg-zinc-50/80 text-left text-xs font-medium uppercase tracking-wide text-zinc-500";
export const adminThClass = "px-5 py-3 font-medium";
export const adminTdClass = "px-5 py-3.5";
export const adminRowClass = "border-t border-zinc-100 text-zinc-700 transition-colors hover:bg-zinc-50/70";
