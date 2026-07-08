"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  createPaymentOrderAction,
  verifyPaymentAction,
} from "@/src/lib/payments/actions";
import { formatCurrency } from "@/src/lib/storefront/format";

const RAZORPAY_SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

type RazorpayHandlerResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description?: string;
  order_id: string;
  prefill?: { name?: string; email?: string; contact?: string };
  theme?: { color?: string };
  handler: (response: RazorpayHandlerResponse) => void;
  modal?: { ondismiss?: () => void };
};

type RazorpayInstance = {
  open: () => void;
  on: (event: string, cb: (response: { error?: { description?: string } }) => void) => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${RAZORPAY_SCRIPT_SRC}"]`,
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.src = RAZORPAY_SCRIPT_SRC;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function RazorpayCheckoutButton({
  addressId,
  grandTotal,
  disabled = false,
}: {
  addressId: string;
  grandTotal: number;
  disabled?: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void loadRazorpayScript();
  }, []);

  const handlePay = useCallback(async () => {
    setError(null);
    setPending(true);

    try {
      const scriptOk = await loadRazorpayScript();
      if (!scriptOk || !window.Razorpay) {
        setError("Could not load the payment gateway. Check your connection and retry.");
        setPending(false);
        return;
      }

      const order = await createPaymentOrderAction(addressId);
      if (order.status === "error") {
        setError(order.message);
        setPending(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "HMART",
        description: "Order payment",
        order_id: order.razorpayOrderId,
        prefill: {
          name: order.buyerName,
          email: order.buyerEmail,
          contact: order.buyerPhone,
        },
        theme: { color: "#16a34a" },
        handler: (response) => {
          void (async () => {
            const result = await verifyPaymentAction({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            if (result.status === "success") {
              router.push(`/orders/${result.orderId}`);
            } else {
              setError(result.message);
              setPending(false);
            }
          })();
        },
        modal: {
          ondismiss: () => {
            setPending(false);
          },
        },
      });

      rzp.on("payment.failed", (response) => {
        setError(response.error?.description ?? "Payment failed. Please try again.");
        setPending(false);
      });

      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please retry.");
      setPending(false);
    }
  }, [addressId, router]);

  return (
    <div className="space-y-3">
      <button
        className="flex h-11 w-full items-center justify-center rounded-full bg-green-600 text-sm font-semibold text-white transition-colors hover:bg-green-700 disabled:bg-zinc-300"
        disabled={disabled || pending}
        onClick={handlePay}
        type="button"
      >
        {pending ? "Processing…" : `Pay ${formatCurrency(grandTotal)}`}
      </button>
      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
