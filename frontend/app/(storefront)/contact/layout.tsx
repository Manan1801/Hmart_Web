import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Questions about an order, refunds or bulk supplies? Send the HMART support team a message.",
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
