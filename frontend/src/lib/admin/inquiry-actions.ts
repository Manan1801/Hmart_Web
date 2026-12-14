"use server";

import { createClient } from "@/src/lib/supabase/server";
import { hasRole } from "@/src/lib/auth/roles";

const STATUSES = ["open", "in_progress", "resolved", "closed"] as const;
type InquiryStatus = (typeof STATUSES)[number];
const PAGE_SIZE = 20;

export type AdminInquiry = {
  id: string;
  type: string;
  name: string;
  email: string;
  phone: string | null;
  order_reference: string | null;
  message: string;
  image_url: string | null;
  status: InquiryStatus;
  created_at: string;
};

function isStatus(value: string): value is InquiryStatus {
  return (STATUSES as readonly string[]).includes(value);
}

/** Reads inquiries directly from Supabase (admin-only RLS policy applies). */
export async function getAdminInquiriesAction(input: { status?: string; page?: number }) {
  if (!(await hasRole("admin"))) {
    return { inquiries: [] as AdminInquiry[], totalCount: 0, error: "Admin access required." };
  }

  const page = input.page && input.page > 0 ? input.page : 1;
  const from = (page - 1) * PAGE_SIZE;
  const supabase = await createClient();
  let query = supabase
    .from("contact_inquiries")
    .select(
      "id, type, name, email, phone, order_reference, message, image_url, status, created_at",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);

  if (input.status && isStatus(input.status)) query = query.eq("status", input.status);

  const { data, count, error } = await query.returns<AdminInquiry[]>();

  return {
    inquiries: data ?? [],
    totalCount: count ?? 0,
    error: error?.message ?? null,
  };
}

export async function updateInquiryStatusAction(input: { id: string; status: string }) {
  if (!(await hasRole("admin"))) {
    return { error: "Admin access required." };
  }
  if (!isStatus(input.status)) {
    return { error: "Invalid status." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("contact_inquiries")
    .update({ status: input.status, updated_at: new Date().toISOString() })
    .eq("id", input.id);

  return { error: error?.message ?? null };
}
