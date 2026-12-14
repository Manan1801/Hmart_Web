import type { SVGProps } from "react";

export type AdminIconName =
  | "dashboard"
  | "products"
  | "categories"
  | "inventory"
  | "orders"
  | "delivery"
  | "inquiries"
  | "users"
  | "reports"
  | "store"
  | "logout"
  | "search"
  | "menu"
  | "close"
  | "rupee"
  | "alert"
  | "arrow-up"
  | "arrow-down"
  | "arrow-right"
  | "plus";

const paths: Record<AdminIconName, string> = {
  dashboard: "M4 13h6V4H4v9Zm0 7h6v-5H4v5Zm10 0h6v-9h-6v9Zm0-16v5h6V4h-6Z",
  products: "M20 7 12 3 4 7m16 0-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4",
  categories: "M4 5h6v6H4V5Zm10 0h6v6h-6V5ZM4 15h6v6H4v-6Zm10 3a3 3 0 1 0 6 0 3 3 0 0 0-6 0Z",
  inventory: "M3 9h18M3 9l2-5h14l2 5M3 9v11h18V9M9 13h6",
  orders: "M6 6h15l-1.5 9h-12L6 6Zm0 0L5 3H2m6 18a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm10 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z",
  delivery: "M3 7h11v9H3V7Zm11 3h4l3 3v3h-7v-6ZM7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm10 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  inquiries: "M4 5h16v11H8l-4 4V5Zm4 5h8M8 8h5",
  users: "M16 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM21 20v-1a4 4 0 0 0-3-3.87M15 4.13a3.5 3.5 0 0 1 0 6.75",
  reports: "M4 20V10m6 10V4m6 16v-7m4 7H2",
  store: "M3 9 5 4h14l2 5M3 9v11h18V9M3 9h18M9 20v-6h6v6",
  logout: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 5 5",
  menu: "M4 6h16M4 12h16M4 18h16",
  close: "M6 6l12 12M18 6 6 18",
  rupee: "M7 4h10M7 8h10M7 4c4.5 0 6 2 6 4s-1.5 4-6 4l7 8",
  alert: "M12 9v4m0 4h.01M10.3 4.3 2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0Z",
  "arrow-up": "M12 19V5m-6 6 6-6 6 6",
  "arrow-down": "M12 5v14m6-6-6 6-6-6",
  "arrow-right": "M5 12h14m-6-6 6 6-6 6",
  plus: "M12 5v14M5 12h14",
};

export function AdminIcon({
  name,
  className = "size-5",
  ...props
}: { name: AdminIconName } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.8}
      viewBox="0 0 24 24"
      {...props}
    >
      <path d={paths[name]} />
    </svg>
  );
}
