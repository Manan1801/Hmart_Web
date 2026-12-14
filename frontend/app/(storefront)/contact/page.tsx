"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  submitContactInquiryAction,
  type ContactActionState,
} from "@/src/lib/contact/actions";

const initialState: ContactActionState = { status: "idle", message: "" };

const inputClass =
  "mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm outline-none transition-colors focus:border-green-500 focus:bg-white focus:ring-4 focus:ring-green-100";

export default function ContactPage() {
  const [state, formAction, isPending] = useActionState(
    submitContactInquiryAction,
    initialState,
  );

  if (state.status === "success") {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
          <svg className="size-8 text-green-600" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
          </svg>
        </div>
        <h1 className="mt-5 text-2xl font-bold text-zinc-950">Message sent</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-600">{state.message}</p>
        <Link
          className="mt-8 inline-flex h-11 items-center justify-center rounded-full bg-green-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-green-700"
          href="/products"
        >
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <div className="rounded-3xl bg-gradient-to-br from-emerald-950 to-green-800 p-8 text-white">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">Contact us</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight">How can we help?</h1>
          <p className="mt-3 text-sm leading-6 text-green-100/80">
            Questions about an order, a refund, bulk supplies for your office, or feedback on the store,
            send us a message and our support team will reply within 24–48 hours.
          </p>
          <ul className="mt-8 space-y-4 text-sm">
            {[
              ["Orders & delivery", "Share your order number so we can find it quickly."],
              ["Refunds & returns", "See our refund policy for eligibility and timelines."],
              ["Bulk & recurring orders", "Tell us quantities and how often you need them."],
            ].map(([title, desc]) => (
              <li className="flex gap-3" key={title}>
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-amber-300" />
                <span>
                  <span className="font-semibold">{title}</span>
                  <span className="block text-green-100/70">{desc}</span>
                </span>
              </li>
            ))}
          </ul>
          <Link className="mt-8 inline-block text-sm font-semibold text-amber-300 hover:text-amber-200" href="/refund-policy">
            Read the refund policy →
          </Link>
        </div>

        <form action={formAction} className="space-y-5 rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-sm sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-zinc-800">Type of inquiry</span>
              <select className={inputClass} defaultValue="general" name="type" required>
                <option value="general">General inquiry</option>
                <option value="bulk">Bulk / office order</option>
                <option value="delivery">Delivery issue</option>
                <option value="refund">Refund request</option>
                <option value="complaint">Complaint</option>
                <option value="feedback">Feedback</option>
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-zinc-800">
                Order reference <span className="text-zinc-400">(optional)</span>
              </span>
              <input className={inputClass} name="orderReference" placeholder="Order number or ID" type="text" />
            </label>
          </div>

          <label className="block">
            <span className="text-sm font-medium text-zinc-800">Your name</span>
            <input autoComplete="name" className={inputClass} minLength={2} name="name" placeholder="Full name" required type="text" />
          </label>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-zinc-800">Email</span>
              <input autoComplete="email" className={inputClass} name="email" placeholder="you@example.com" required type="email" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-zinc-800">
                Phone <span className="text-zinc-400">(optional)</span>
              </span>
              <input autoComplete="tel" className={inputClass} name="phone" placeholder="+91 98765 43210" type="tel" />
            </label>
          </div>

          <label className="block">
            <span className="text-sm font-medium text-zinc-800">Message</span>
            <textarea
              className="mt-1.5 w-full resize-y rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-3 text-sm outline-none transition-colors focus:border-green-500 focus:bg-white focus:ring-4 focus:ring-green-100"
              minLength={10}
              name="message"
              placeholder="Describe your question or issue in detail…"
              required
              rows={6}
            />
          </label>

          {state.status === "error" ? (
            <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              {state.message}
            </p>
          ) : null}

          <button
            className="flex h-12 w-full items-center justify-center rounded-full bg-green-600 text-sm font-bold text-white transition-colors hover:bg-green-700 disabled:opacity-60"
            disabled={isPending}
            type="submit"
          >
            {isPending ? "Sending…" : "Send message"}
          </button>
        </form>
      </div>
    </div>
  );
}
