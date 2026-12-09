"use client";

import { useState, useTransition } from "react";
import type { PendingOrder } from "@/lib/dashboard";
import { formatPeso } from "@/lib/format";
import { cancelOrderAsOwner, completeOrder } from "./actions";

function timeLeft(expiresAt: string, now: number): string {
  const mins = Math.max(0, Math.round((new Date(expiresAt).getTime() - now) / 60_000));
  if (mins < 60) return `${mins} min left`;
  return `${Math.round(mins / 60)} hr left`;
}

function OrderRow({ order, now }: { order: PendingOrder; now: number }) {
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const run = (action: (id: string) => Promise<{ error?: string }>) =>
    start(async () => {
      setError("");
      const res = await action(order.id);
      if (res.error) setError(res.error);
    });
  const isNew = now - new Date(order.created_at).getTime() < 10 * 60_000;
  const urgent = new Date(order.expires_at).getTime() - now < 2 * 3_600_000;

  return (
    <li className="py-3" aria-busy={pending}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 font-semibold">
            {order.code}
            {isNew && <span className="pill bg-brand-700 text-white">New</span>}
          </p>
          <p className="text-sm text-stone-700">
            {order.customer_name} ·{" "}
            <a href={`tel:${order.customer_phone}`} className="font-semibold text-brand-700 hover:underline">
              {order.customer_phone}
            </a>
          </p>
          <p className="mt-1 text-sm text-stone-600">
            {order.order_items.map((i) => `${i.quantity} × ${i.product_name}`).join(", ")}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-display text-lg font-black">{formatPeso(Number(order.total))}</p>
          <p className={`text-xs ${urgent ? "font-semibold text-red-700" : "text-muted"}`}>{timeLeft(order.expires_at, now)}</p>
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
      <div className="mt-2 flex flex-wrap gap-2">
        {confirmCancel ? (
          <>
            <button className="btn-danger min-h-10 py-2" onClick={() => run(cancelOrderAsOwner)} disabled={pending}>
              Yes, cancel and restock
            </button>
            <button className="btn-ghost min-h-10 py-2" onClick={() => setConfirmCancel(false)} disabled={pending}>
              Keep it
            </button>
          </>
        ) : (
          <>
            <button className="btn-primary min-h-10 py-2" onClick={() => run(completeOrder)} disabled={pending}>
              {pending ? "Saving…" : "Paid & picked up"}
            </button>
            <button className="btn-ghost min-h-10 py-2 text-stone-600" onClick={() => setConfirmCancel(true)} disabled={pending}>
              Cancel
            </button>
          </>
        )}
      </div>
    </li>
  );
}

export function PendingOrders({ orders, now }: { orders: PendingOrder[]; now: number }) {
  if (!orders.length) {
    return (
      <p className="text-sm text-stone-600">
        No orders waiting. When a customer confirms a &ldquo;pabili&rdquo; in the chat, it shows up here on its own.
      </p>
    );
  }
  return (
    <ul className="divide-y divide-line">
      {orders.map((o) => (
        <OrderRow key={o.id} order={o} now={now} />
      ))}
    </ul>
  );
}
