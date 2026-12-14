"use client";

import { useActionState } from "react";
import { setUserRoleAction, type UserRoleActionState } from "@/src/lib/admin/user-actions";

const initial: UserRoleActionState = { status: "idle", message: "" };

export function UserRoleToggle({
  userId,
  role,
  granted,
  label,
  disabled,
}: {
  userId: string;
  role: string;
  granted: boolean;
  label: string;
  disabled?: boolean;
}) {
  const [state, formAction, pending] = useActionState(setUserRoleAction, initial);

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        const verb = granted ? "Remove" : "Grant";
        if (!window.confirm(`${verb} ${label.toLowerCase()} access for this user?`)) event.preventDefault();
      }}
    >
      <input name="userId" type="hidden" value={userId} />
      <input name="role" type="hidden" value={role} />
      <input name="grant" type="hidden" value={granted ? "false" : "true"} />
      <button
        className={`h-8 rounded-lg px-3 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
          granted
            ? "border border-zinc-200 bg-white text-zinc-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
            : "border border-green-200 bg-green-50 text-green-800 hover:bg-green-100"
        }`}
        disabled={disabled || pending}
        title={disabled ? "You can't remove your own admin access" : undefined}
        type="submit"
      >
        {pending ? "Saving…" : granted ? `Remove ${label.toLowerCase()}` : `Make ${label.toLowerCase()}`}
      </button>
      {state.status === "error" ? (
        <p className="mt-1 max-w-48 text-xs text-red-600" role="alert">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
