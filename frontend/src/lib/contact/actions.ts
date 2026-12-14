"use server";

import { createClient } from "@/src/lib/supabase/server";

export type ContactActionState = {
  status: "idle" | "success" | "error";
  message: string;
};

const INQUIRY_TYPES = new Set(["general", "complaint", "feedback", "refund", "delivery", "bulk"]);
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function read(formData: FormData, key: string, max: number) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/**
 * Saves a Contact Us inquiry straight to Supabase. Row level security allows
 * anyone to insert into contact_inquiries, so this works for guests too and
 * no longer depends on the separate Express API being deployed.
 */
export async function submitContactInquiryAction(
  _previous: ContactActionState,
  formData: FormData,
): Promise<ContactActionState> {
  const type = read(formData, "type", 40) || "general";
  const name = read(formData, "name", 120);
  const email = read(formData, "email", 200).toLowerCase();
  const phone = read(formData, "phone", 30);
  const orderReference = read(formData, "orderReference", 100);
  const message = read(formData, "message", 4000);

  if (!INQUIRY_TYPES.has(type)) {
    return { status: "error", message: "Choose a valid inquiry type." };
  }
  if (name.length < 2) {
    return { status: "error", message: "Please enter your name." };
  }
  if (!EMAIL_PATTERN.test(email)) {
    return { status: "error", message: "Please enter a valid email address." };
  }
  if (phone && !/^[+\d][\d\s-]{6,}$/.test(phone)) {
    return { status: "error", message: "Please enter a valid phone number." };
  }
  if (message.length < 10) {
    return { status: "error", message: "Please tell us a little more (at least 10 characters)." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("contact_inquiries").insert({
    type,
    name,
    email,
    phone: phone || null,
    order_reference: orderReference || null,
    message,
    status: "open",
  });

  if (error) {
    return {
      status: "error",
      message: "We couldn't send your message right now. Please try again in a moment.",
    };
  }

  return {
    status: "success",
    message: "Thanks! Your message has been received. Our team will get back to you within 24–48 hours.",
  };
}
