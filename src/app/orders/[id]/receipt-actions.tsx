"use client";

import { useRouter } from "next/navigation";
import { PaymentPanel } from "@/components/payment-panel";
import { useEffect, useState, useTransition } from "react";
import { rememberOrder, savedCustomer } from "@/lib/order-device";
import type { Receipt } from "@/lib/order-types";
import { cancelOrder } from "../actions";

export function ReceiptActions({ receipt }: { receipt: Receipt }) {
  const router = useRouter();
  const [phone, setPhone] = useState(() => (typeof window === "undefined" ? "" : (savedCustomer()?.phone ?? "")));
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  // Anyone opening this receipt on their device can find it again under My orders.
  useEffect(() => rememberOrder(receipt.id), [receipt.id]);

  function cancel() {
    setError("");
    start(async () => {
      const res = await cancelOrder(receipt.id, phone || undefined);
      if (!res.receipt) return setError(res.error ?? "Couldn't cancel the order.");
      setConfirming(false);
      router.refresh();
    });
  }

  return (
    <div className="mt-5 space-y-3 print:hidden">
      <PaymentPanel receipt={receipt} onReceipt={() => router.refresh()} />
      <button className="btn-secondary w-full" onClick={() => window.print()}>
        Print or save as PDF
      </button>
      {receipt.status === "pending" &&
        !["submitted", "confirmed"].includes(receipt.paymentStatus) &&
        (confirming ? (
          <div className="card space-y-3 p-4">
            <p className="text-sm">
              Cancel this order? The store will put the items back on the shelf.
            </p>
            <label className="block text-xs font-semibold text-stone-700">
              Mobile number used for this order
              <input
                className="input mt-1 min-h-10 shadow-none ring-1 ring-line"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                inputMode="tel"
                placeholder="0917 123 4567"
              />
            </label>
            {error && (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            )}
            <div className="flex gap-2">
              <button className="btn-danger flex-1" onClick={cancel} disabled={pending}>
                {pending ? "Cancelling…" : "Yes, cancel"}
              </button>
              <button className="btn-ghost flex-1" onClick={() => setConfirming(false)} disabled={pending}>
                Keep order
              </button>
            </div>
          </div>
        ) : (
          <button className="btn-ghost w-full text-red-700 hover:bg-red-50" onClick={() => setConfirming(true)}>
            Cancel order
          </button>
        ))}
    </div>
  );
}
