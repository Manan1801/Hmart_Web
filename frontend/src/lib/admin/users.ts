import { getAdminReader } from "@/src/lib/admin/dashboard";
import { isAuthRole } from "@/src/lib/auth/roles";
import type { AuthRole } from "@/src/lib/auth/types";

export const USERS_PAGE_SIZE = 20;

export type AdminUser = {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  status: string;
  createdAt: string;
  roles: AuthRole[];
};

type ProfileRow = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  status: string | null;
  created_at: string;
};

export async function getAdminUsers({
  search,
  role,
  page,
}: {
  search: string;
  role: string;
  page: number;
}): Promise<{
  users: AdminUser[];
  totalCount: number;
  roleCounts: Record<AuthRole, number>;
  error: string | null;
  elevated: boolean;
}> {
  const { client, elevated } = await getAdminReader();
  const roleCounts: Record<AuthRole, number> = { admin: 0, buyer: 0, delivery_partner: 0 };
  const safePage = page > 0 ? page : 1;

  const { data: roleRows, error: roleError } = await client
    .from("user_roles")
    .select("user_id, roles(code)");

  if (roleError) {
    return { users: [], totalCount: 0, roleCounts, error: roleError.message, elevated };
  }

  const rolesByUser = new Map<string, AuthRole[]>();
  for (const row of (roleRows ?? []) as unknown as {
    user_id: string;
    roles: { code: string } | { code: string }[] | null;
  }[]) {
    const codes = (Array.isArray(row.roles) ? row.roles : [row.roles])
      .map((r) => r?.code)
      .filter((code): code is AuthRole => typeof code === "string" && isAuthRole(code));
    const list = rolesByUser.get(row.user_id) ?? [];
    for (const code of codes) {
      list.push(code);
      roleCounts[code] += 1;
    }
    rolesByUser.set(row.user_id, list);
  }

  let query = client
    .from("profiles")
    .select("id, full_name, email, phone, status, created_at", { count: "exact" })
    .order("created_at", { ascending: false });

  const term = search.trim().replace(/[,()]/g, " ");
  if (term) {
    query = query.or(`full_name.ilike.%${term}%,email.ilike.%${term}%,phone.ilike.%${term}%`);
  }

  if (isAuthRole(role)) {
    const ids = [...rolesByUser.entries()]
      .filter(([, roles]) => roles.includes(role))
      .map(([id]) => id);
    query = query.in("id", ids.length ? ids : ["00000000-0000-0000-0000-000000000000"]);
  }

  const from = (safePage - 1) * USERS_PAGE_SIZE;
  const { data, count, error } = await query.range(from, from + USERS_PAGE_SIZE - 1);

  if (error) {
    return { users: [], totalCount: 0, roleCounts, error: error.message, elevated };
  }

  return {
    users: ((data ?? []) as ProfileRow[]).map((row) => ({
      id: row.id,
      fullName: row.full_name || "—",
      email: row.email || "",
      phone: row.phone,
      status: row.status || "active",
      createdAt: row.created_at,
      roles: rolesByUser.get(row.id) ?? [],
    })),
    totalCount: count ?? 0,
    roleCounts,
    error: null,
    elevated,
  };
}
