import Link from "next/link";
import type { ReactNode } from "react";

type AuthCardProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: {
    label: string;
    href: string;
    text: string;
  };
};

export function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <main className="min-h-screen bg-[#f8faf7] text-zinc-950 lg:grid lg:grid-cols-[1fr_1.1fr]">
      {/* Brand panel (desktop) */}
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-emerald-950 via-green-900 to-emerald-800 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-green-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-amber-400/10 blur-3xl" />
        <Link className="relative inline-flex w-fit rounded-xl bg-white px-3 py-2" href="/">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="H-MART" className="h-10 w-auto" src="/logo.png" />
        </Link>
        <div className="relative max-w-md">
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight">
            Everything your space needs,{" "}
            <span className="text-amber-300">in one cart.</span>
          </h2>
          <ul className="mt-8 space-y-4 text-sm text-green-100/85">
            {[
              "Track every order from checkout to delivery",
              "Your cart is saved across devices once you sign in",
              "Faster checkout with your saved details",
            ].map((item) => (
              <li className="flex items-center gap-3" key={item}>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-amber-300">
                  <svg className="size-3.5" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
                    <path d="m4.5 12.75 6 6 9-13.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-green-100/50">© {new Date().getFullYear()} HMART</p>
      </aside>

      {/* Form */}
      <div className="flex min-h-screen flex-col px-5 py-8 sm:px-10">
        <div className="flex items-center justify-between">
          <Link className="lg:invisible" href="/">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="H-MART" className="h-10 w-auto" src="/logo.png" />
          </Link>
          <Link className="text-sm font-medium text-zinc-500 transition-colors hover:text-green-700" href="/">
            ← Back to store
          </Link>
        </div>

        <section className="mx-auto my-auto w-full max-w-md py-10">
          <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-zinc-500">{subtitle}</p>

          <div className="mt-8">{children}</div>

          {footer ? (
            <p className="mt-8 text-center text-sm text-zinc-600">
              {footer.text}{" "}
              <Link className="font-semibold text-green-700 hover:text-green-800" href={footer.href}>
                {footer.label}
              </Link>
            </p>
          ) : null}
        </section>
      </div>
    </main>
  );
}
