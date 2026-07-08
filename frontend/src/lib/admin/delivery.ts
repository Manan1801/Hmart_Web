import { createAdminClient } from "@/src/lib/supabase/admin";

export type DeliveryPartner = {
  id: string;
  fullName: string;
  email: string;
};

export type OrderDelivery = {
  id: string;
  partnerId: string;
  status: string;
  trackingNumber: string | null;
  note: string | null;
  assignedAt: string;
  acceptedAt: string | null;
  pickedUpAt: string | null;
  deliveredAt: string | null;
};

type UserRoleRow = {
  user_id: string;
  roles: { code: string } | { code: string }[] | null;
};

type ProfileRow = {
  id: string;
  full_name: string | null;
  email: string | null;
};

type DeliveryRow = {
  id: string;
  partner_id: string;
  status: string;
  tracking_number: string | null;
  note: string | null;
  assigned_at: string;
  accepted_at: string | null;
  picked_up_at: string | null;
  delivered_at: string | null;
};

export async function getDeliveryPartners(): Promise<DeliveryPartner[]> {
  const supabase = createAdminClient();

  const { data: roleRows, error: roleError } = await supabase
    .from("user_roles")
    .select("user_id, roles(code)")
    .returns<UserRoleRow[]>();

  if (roleError) {
    throw new Error(`Unable to load delivery partners: ${roleError.message}`);
  }

  const partnerIds = (roleRows ?? [])
    .filter((row) => {
      const roles = Array.isArray(row.roles) ? row.roles : [row.roles];
      return roles.some((role) => role?.code === "delivery_partner");
    })
    .map((row) => row.user_id);

  if (partnerIds.length === 0) {
    return [];
  }

  const { data: profiles, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, email")
    .in("id", partnerIds)
    .returns<ProfileRow[]>();

  if (profileError) {
    throw new Error(`Unable to load delivery partners: ${profileError.message}`);
  }

  return (profiles ?? []).map((profile) => ({
    id: profile.id,
    fullName: profile.full_name ?? "Unnamed partner",
    email: profile.email ?? "",
  }));
}

export async function getOrderDelivery(
  orderId: string,
): Promise<OrderDelivery | null> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("deliveries")
    .select(
      "id, partner_id, status, tracking_number, note, assigned_at, accepted_at, picked_up_at, delivered_at",
    )
    .eq("order_id", orderId)
    .maybeSingle()
    .returns<DeliveryRow | null>();

  if (error) {
    throw new Error(`Unable to load delivery: ${error.message}`);
  }

  if (!data) {
    return null;
  }

  return {
    id: data.id,
    partnerId: data.partner_id,
    status: data.status,
    trackingNumber: data.tracking_number,
    note: data.note,
    assignedAt: data.assigned_at,
    acceptedAt: data.accepted_at,
    pickedUpAt: data.picked_up_at,
    deliveredAt: data.delivered_at,
  };
}
