"use client";

import { useActionState } from "react";
import {
  assignDeliveryPartnerAction,
  initialAssignDeliveryActionState,
} from "@/src/lib/admin/delivery-actions";
import type { DeliveryPartner } from "@/src/lib/admin/delivery";

export function AssignDeliveryForm({
  orderId,
  partners,
  currentPartnerId,
  disabled = false,
}: {
  orderId: string;
  partners: DeliveryPartner[];
  currentPartnerId?: string;
  disabled?: boolean;
}) {
  const [state, formAction, isPending] = useActionState(
    assignDeliveryPartnerAction,
    initialAssignDeliveryActionState,
  );

  if (partners.length === 0) {
    return (
      <p className="text-sm text-zinc-600">
        No delivery partners available. Add a user with the delivery partner role.
      </p>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input name="orderId" type="hidden" value={orderId} />
      <label className="block">
        <span className="text-sm font-medium text-zinc-800">Delivery partner</span>
        <select
          className="mt-2 h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm outline-none transition-colors focus:border-green-600 focus:ring-4 focus:ring-green-600/10 disabled:bg-zinc-100"
          defaultValue={currentPartnerId ?? ""}
          disabled={disabled}
          name="partnerId"
        >
          <option disabled value="">
            Select a partner
          </option>
          {partners.map((partner) => (
            <option key={partner.id} value={partner.id}>
              {partner.fullName}
              {partner.email ? ` (${partner.email})` : ""}
            </option>
          ))}
        </select>
      </label>
      <button
        className="inline-flex h-10 items-center justify-center rounded-lg bg-green-700 px-4 text-sm font-medium text-white transition-colors hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-zinc-300"
        disabled={isPending || disabled}
        type="submit"
      >
        {isPending ? "Assigning..." : currentPartnerId ? "Reassign partner" : "Assign partner"}
      </button>
      {disabled ? (
        <p className="text-xs text-zinc-500">
          Assignment is available once the order is paid.
        </p>
      ) : null}
      {state.status !== "idle" ? (
        <p
          className={`text-sm ${
            state.status === "success" ? "text-emerald-700" : "text-red-700"
          }`}
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
