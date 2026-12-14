"use server";

import { revalidatePath } from "next/cache";
import { getAdminReader } from "@/src/lib/admin/dashboard";
import { hasRole, isAuthRole } from "@/src/lib/auth/roles";
import { getCurrentUser } from "@/src/lib/auth/session";

export type UserRoleActionState = { status: "idle" | "success" | "error"; message: string };

/** Grants or removes one role. Admin-only; an admin cannot remove their own admin role. */
export async function setUserRoleAction(
  _previous: UserRoleActionState,
  formData: FormData,
): Promise<UserRoleActionState> {
  if (!(await hasRole("admin"))) {
    return { status: "error", message: "Admin access required." };
  }

  const userId = String(formData.get("userId") ?? "");
  const role = String(formData.get("role") ?? "");
  const grant = formData.get("grant") === "true";
  const currentUser = await getCurrentUser();

  if (!userId || !isAuthRole(role)) {
    return { status: "error", message: "Invalid request." };
  }

  if (!grant && role === "admin" && currentUser?.id === userId) {
    return { status: "error", message: "You can't remove your own admin access." };
  }

  const { client, elevated } = await getAdminReader();

  if (!elevated) {
    return {
      status: "error",
      message: "Role changes need SUPABASE_SERVICE_ROLE_KEY to be set on the server.",
    };
  }

  const { data: roleRow, error: roleError } = await client
    .from("roles")
    .select("id")
    .eq("code", role)
    .single();

  if (roleError || !roleRow) {
    return { status: "error", message: "That role does not exist." };
  }

  const { error } = grant
    ? await client
        .from("user_roles")
        .upsert({ user_id: userId, role_id: roleRow.id }, { onConflict: "user_id,role_id" })
    : await client.from("user_roles").delete().eq("user_id", userId).eq("role_id", roleRow.id);

  if (error) {
    return { status: "error", message: error.message };
  }

  revalidatePath("/admin/users");
  return { status: "success", message: grant ? "Role granted." : "Role removed." };
}
