"use client";

import { useState, useTransition } from "react";
import type { PendingOrder } from "@/lib/dashboard";
import { formatPeso } from "@/lib/format";
import { cancelOrderAsOwner, completeOrder, markRefunded, reviewPayment } from "./actions";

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
  const checking = order.payment_status === "submitted";
  const paid = order.payment_status === "confirmed";
  const urgent = !checking && !paid && new Date(order.expires_at).getTime() - now < 2 * 3_600_000;

  return (
    <li className="py-3" aria-busy={pending}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 font-semibold">
            {order.code}
            {paid && <span className="pill bg-brand-50 text-brand-800">Paid by wallet</span>}
            {checking && <span className="pill bg-amber-100 text-amber-900">Check payment</span>}
            {isNew && <span className="pill bg-brand-700 text-white">New</span>}
          </p>
          <p className="text-sm text-stone-700">
            {order.customer_name} ·{" "}
            <a href={`tel:${order.customer_phone}`} className="inline-block font-semibold text-brand-700 hover:underline">
              {order.customer_phone}
            </a>
          </p>
          <p className="mt-1 text-sm text-stone-600">
            {order.order_items.map((i) => `${i.quantity} × ${i.product_name}`).join(", ")}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-display text-lg font-black">{formatPeso(Number(order.total))}</p>
          <p className={`text-xs ${urgent ? "font-semibold text-red-700" : "text-muted"}`}>{checking || paid ? "Held for customer" : timeLeft(order.expires_at, now)}</p>
        </div>
      </div>
      {checking && (
        <p className="mt-2 rounded-2xl bg-amber-50 p-3 text-sm text-amber-900">
          Look in your wallet app for <b>{formatPeso(Number(order.total))}</b> with reference <b className="break-all">{order.payment_ref}</b>.
          Don&apos;t rely on a screenshot.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
      <div className="mt-2 flex flex-wrap gap-2">
        {checking ? (
          <>
            <button className="btn-primary min-h-10 py-2" onClick={() => run((id) => reviewPayment(id, true))} disabled={pending}>
              {pending ? "Saving…" : "Payment received"}
            </button>
            <button className="btn-ghost min-h-10 py-2 text-stone-600" onClick={() => run((id) => reviewPayment(id, false))} disabled={pending}>
              Not received
            </button>
          </>
        ) : confirmCancel ? (
          <>
            <button className="btn-danger min-h-10 py-2" onClick={() => run(cancelOrderAsOwner)} disabled={pending}>
              {paid ? "Yes, cancel. I'll refund it" : "Yes, cancel and restock"}
            </button>
            <button className="btn-ghost min-h-10 py-2" onClick={() => setConfirmCancel(false)} disabled={pending}>
              Keep it
            </button>
          </>
        ) : (
          <>
            <button className="btn-primary min-h-10 py-2" onClick={() => run(completeOrder)} disabled={pending}>
              {pending ? "Saving…" : paid ? "Picked up" : "Paid & picked up"}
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

export type RefundDue = Pick<PendingOrder, "id" | "code" | "customer_name" | "customer_phone" | "total">;

/** Paid orders the store cancelled. The owner returns the money from their own wallet. */
export function RefundsDue({ orders }: { orders: RefundDue[] }) {
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  if (!orders.length) return null;
  return (
    <div className="mb-3 rounded-2xl bg-amber-50 p-3 text-sm text-amber-900">
      <p className="font-semibold">Refunds to send</p>
      <ul className="mt-1 space-y-2">
        {orders.map((o) => (
          <li key={o.id} className="flex flex-wrap items-center justify-between gap-2">
            <span>
              {o.code}: {formatPeso(Number(o.total))} to {o.customer_name},{" "}
              <a href={`tel:${o.customer_phone}`} className="font-semibold underline">{o.customer_phone}</a>
            </span>
            <button
              className="btn-secondary min-h-10 py-1.5"
              disabled={pending}
              onClick={() => start(async () => setError((await markRefunded(o.id)).error ?? ""))}
            >
              I sent the refund
            </button>
          </li>
        ))}
      </ul>
      {error && <p role="alert" className="mt-2 text-red-700">{error}</p>}
    </div>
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
