import Link from "next/link";
import type { ReactNode } from "react";

/** "Check your inbox" panel shown after an auth email is sent. */
export function CheckEmail({
  email,
  title,
  description,
  children,
}: {
  email: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-green-200 bg-green-50 p-6 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-green-600 shadow-sm">
          <svg className="size-7" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
            <path
              d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <h2 className="mt-4 text-lg font-bold text-zinc-950">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          {description} <span className="font-semibold text-zinc-900">{email}</span>
        </p>
        <p className="mt-3 text-xs text-zinc-500">
          It can take a minute or two. Don&apos;t forget to check your spam or promotions folder.
        </p>
      </div>
      {children}
      <Link
        className="flex h-11 w-full items-center justify-center rounded-full text-sm font-semibold text-green-700 transition-colors hover:bg-green-50"
        href="/login"
      >
        Back to sign in
      </Link>
    </div>
  );
}
