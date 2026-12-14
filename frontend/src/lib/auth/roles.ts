import { redirect } from "next/navigation";
import { createAdminClient } from "@/src/lib/supabase/admin";
import { createClient } from "@/src/lib/supabase/server";
import { AUTH_ROLES, type AuthRole } from "./types";
import { requireUser } from "./session";

type UserRoleRow = {
  roles: { code: string } | { code: string }[] | null;
};

export function isAuthRole(value: string): value is AuthRole {
  return Object.values(AUTH_ROLES).includes(value as AuthRole);
}

function normalizeRoleRows(rows: UserRoleRow[] | null): AuthRole[] {
  return (rows ?? []).flatMap((row) => {
    const roles = Array.isArray(row.roles) ? row.roles : [row.roles];

    return roles
      .map((role) => role?.code)
      .filter((role): role is AuthRole =>
        typeof role === "string" && isAuthRole(role),
      );
  });
}

async function readRoleRows(userId: string): Promise<AuthRole[] | null> {
  // 1. Service-role client: not affected by row level security. The user id
  //    always comes from a verified session (requireUser) or a server caller.
  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("user_roles")
      .select("roles(code)")
      .eq("user_id", userId);

    if (!error) {
      return normalizeRoleRows(data as UserRoleRow[] | null);
    }
  } catch {
    // SUPABASE_SERVICE_ROLE_KEY not configured: fall through.
  }

  return null;
}

/**
 * Asks the database's security-definer helper `user_has_role`, which checks the
 * signed-in user's roles without depending on table read policies.
 */
async function rolesFromDatabaseHelper(exclude: AuthRole[]): Promise<AuthRole[]> {
  const supabase = await createClient();
  const candidates = Object.values(AUTH_ROLES).filter((role) => !exclude.includes(role));
  const results = await Promise.all(
    candidates.map(async (role) => {
      const { data, error } = await supabase.rpc("user_has_role", { role_code: role });
      return !error && data === true ? role : null;
    }),
  );

  return results.filter((role): role is AuthRole => role !== null);
}

export async function getUserRoles(userId?: string): Promise<AuthRole[]> {
  const currentUserId = (await requireUser()).id;
  const resolvedUserId = userId ?? currentUserId;

  const elevated = await readRoleRows(resolvedUserId);
  if (elevated && elevated.length > 0) {
    return elevated;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("user_roles")
    .select("roles(code)")
    .eq("user_id", resolvedUserId);

  const roles = error ? [] : normalizeRoleRows(data);

  // Table policies can hide role rows (or the joined role code) from the
  // user's own session. For the signed-in user, confirm with the helper.
  if (resolvedUserId === currentUserId && !roles.includes("admin")) {
    const extra = await rolesFromDatabaseHelper(roles);
    roles.push(...extra);
  }

  if (error && roles.length === 0) {
    console.error("Unable to load user roles:", error.message);
  }

  return [...new Set(roles)];
}

export async function hasRole(allowedRoles: AuthRole | AuthRole[]) {
  const roles = await getUserRoles();
  const allowed = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

  return roles.some((role) => allowed.includes(role));
}

export async function requireRole(
  allowedRoles: AuthRole | AuthRole[],
  pathname = "/",
) {
  await requireUser(pathname);

  const authorized = await hasRole(allowedRoles);

  if (!authorized) {
    redirect("/unauthorized");
  }
}
