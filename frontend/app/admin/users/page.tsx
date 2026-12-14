import Link from "next/link";
import { AdminIcon } from "@/src/components/admin/admin-icons";
import { AdminPageHeader } from "@/src/components/admin/admin-page-header";
import {
  EmptyState,
  Notice,
  Panel,
  StatCard,
  StatusBadge,
  adminRowClass,
  adminTableClass,
  adminTdClass,
  adminThClass,
  adminTheadClass,
  formatDate,
  formatNumber,
} from "@/src/components/admin/admin-ui";
import { AdminAvatar } from "@/src/components/admin/admin-sidebar";
import { UserRoleToggle } from "@/src/components/admin/user-role-toggle";
import { USERS_PAGE_SIZE, getAdminUsers } from "@/src/lib/admin/users";
import { getCurrentUser } from "@/src/lib/auth/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Users & roles" };

const roleLabels: Record<string, string> = {
  admin: "Admin",
  buyer: "Customer",
  delivery_partner: "Delivery partner",
};

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

function param(params: Record<string, string | string[] | undefined>, key: string) {
  const value = params[key];
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export default async function AdminUsersPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const search = param(params, "q").trim();
  const role = param(params, "role");
  const page = Math.max(Number.parseInt(param(params, "page"), 10) || 1, 1);
  const [result, currentUser] = await Promise.all([getAdminUsers({ search, role, page }), getCurrentUser()]);
  const totalPages = Math.max(Math.ceil(result.totalCount / USERS_PAGE_SIZE), 1);

  const href = (overrides: Record<string, string | number>) => {
    const query = new URLSearchParams();
    const merged = { q: search, role, page: String(page), ...overrides };
    for (const [key, value] of Object.entries(merged)) {
      if (value && !(key === "page" && String(value) === "1")) query.set(key, String(value));
    }
    const text = query.toString();
    return text ? `/admin/users?${text}` : "/admin/users";
  };

  const filters = [
    { value: "", label: "All" },
    { value: "admin", label: "Admins" },
    { value: "buyer", label: "Customers" },
    { value: "delivery_partner", label: "Delivery" },
  ];

  return (
    <>
      <AdminPageHeader
        description="Everyone with an HMART account. Give staff admin or delivery access from here."
        eyebrow="People"
        title="Users & roles"
      />

      {!result.elevated ? (
        <Notice>
          Showing only what your account can read. Set <code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code> on
          the server to list every user and change roles.
        </Notice>
      ) : null}
      {result.error ? <Notice tone="red">Unable to load users: {result.error}</Notice> : null}

      <section className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard detail="Full access to this panel" icon="users" label="Admins" value={formatNumber(result.roleCounts.admin)} />
        <StatCard detail="Shopping accounts" icon="orders" label="Customers" tone="sky" value={formatNumber(result.roleCounts.buyer)} />
        <StatCard
          detail="Delivery portal access"
          icon="delivery"
          label="Delivery partners"
          tone="violet"
          value={formatNumber(result.roleCounts.delivery_partner)}
        />
      </section>

      <Panel>
        <div className="flex flex-col gap-3 border-b border-zinc-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1 rounded-xl bg-zinc-100 p-1">
            {filters.map((filter) => (
              <Link
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  role === filter.value ? "bg-white text-zinc-950 shadow-sm" : "text-zinc-500 hover:text-zinc-900"
                }`}
                href={href({ role: filter.value, page: 1 })}
                key={filter.value || "all"}
              >
                {filter.label}
              </Link>
            ))}
          </div>
          <form className="flex gap-2" method="get">
            {role ? <input name="role" type="hidden" value={role} /> : null}
            <label className="relative flex-1 lg:w-72">
              <span className="sr-only">Search users</span>
              <AdminIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" name="search" />
              <input
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-green-600 focus:ring-4 focus:ring-green-600/10"
                defaultValue={search}
                name="q"
                placeholder="Name, email or phone"
                type="search"
              />
            </label>
            <button className="h-10 rounded-xl bg-green-700 px-4 text-sm font-semibold text-white hover:bg-green-800" type="submit">
              Search
            </button>
          </form>
        </div>

        {result.users.length ? (
          <div className="overflow-x-auto">
            <table className={adminTableClass}>
              <thead className={adminTheadClass}>
                <tr>
                  <th className={adminThClass}>User</th>
                  <th className={adminThClass}>Roles</th>
                  <th className={adminThClass}>Status</th>
                  <th className={adminThClass}>Joined</th>
                  <th className={`${adminThClass} text-right`}>Access</th>
                </tr>
              </thead>
              <tbody>
                {result.users.map((user) => {
                  const isAdmin = user.roles.includes("admin");
                  const isDelivery = user.roles.includes("delivery_partner");
                  const isSelf = currentUser?.id === user.id;
                  return (
                    <tr className={adminRowClass} key={user.id}>
                      <td className={adminTdClass}>
                        <div className="flex items-center gap-3">
                          <AdminAvatar className="size-9" name={user.fullName === "—" ? user.email : user.fullName} />
                          <div className="min-w-0">
                            <p className="truncate font-medium text-zinc-950">
                              {user.fullName}
                              {isSelf ? <span className="ml-2 text-xs font-normal text-zinc-400">(you)</span> : null}
                            </p>
                            <p className="truncate text-xs text-zinc-500">
                              {user.email}
                              {user.phone ? ` · ${user.phone}` : ""}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className={adminTdClass}>
                        <div className="flex flex-wrap gap-1.5">
                          {user.roles.length ? (
                            user.roles.map((code) => <StatusBadge key={code} label={roleLabels[code]} status={code} />)
                          ) : (
                            <span className="text-xs text-zinc-400">No role</span>
                          )}
                        </div>
                      </td>
                      <td className={adminTdClass}>
                        <StatusBadge status={user.status} />
                      </td>
                      <td className={`${adminTdClass} whitespace-nowrap text-zinc-500`}>{formatDate(user.createdAt)}</td>
                      <td className={adminTdClass}>
                        <div className="flex items-start justify-end gap-2">
                          <UserRoleToggle granted={isDelivery} label="Delivery" role="delivery_partner" userId={user.id} />
                          <UserRoleToggle disabled={isSelf && isAdmin} granted={isAdmin} label="Admin" role="admin" userId={user.id} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState description="Try a different search or filter." icon="users" title="No users found" />
        )}

        {totalPages > 1 ? (
          <div className="flex items-center justify-between border-t border-zinc-100 px-5 py-3 text-sm text-zinc-500">
            <span>
              Page {page} of {totalPages} · {formatNumber(result.totalCount)} users
            </span>
            <div className="flex gap-2">
              {page > 1 ? (
                <Link className="rounded-lg border border-zinc-200 px-3 py-1.5 hover:bg-zinc-50" href={href({ page: page - 1 })}>
                  Previous
                </Link>
              ) : null}
              {page < totalPages ? (
                <Link className="rounded-lg border border-zinc-200 px-3 py-1.5 hover:bg-zinc-50" href={href({ page: page + 1 })}>
                  Next
                </Link>
              ) : null}
            </div>
          </div>
        ) : null}
      </Panel>
    </>
  );
}
