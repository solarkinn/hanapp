"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Icon } from "@/components/icons";
import { PaymentPanel } from "@/components/payment-panel";
import { ReceiptView } from "@/components/receipt";
import { formatPeso } from "@/lib/format";
import { rememberCustomer, rememberOrder, savedCustomer } from "@/lib/order-device";
import { normalizePhone, WALLET_LABEL, type OrderDraft, type Receipt } from "@/lib/order-types";
import { placeOrder } from "@/app/orders/actions";

/** Pilo's draft order. Nothing is reserved until the customer taps Confirm order. */
export function OrderDraftCard({ draft, onPlaced }: { draft: OrderDraft; onPlaced?: () => void }) {
  const [quantities, setQuantities] = useState(() => draft.items.map((i) => i.quantity));
  const [customer, setCustomer] = useState(() => (typeof window === "undefined" ? null : savedCustomer()) ?? { name: "", phone: "" });
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  if (receipt) {
    return (
      <div className="reply-in w-full max-w-sm">
        <ReceiptView receipt={receipt} />
        <div className="mt-3">
          <PaymentPanel receipt={receipt} onReceipt={setReceipt} startOpen={draft.payNow} />
        </div>
        <Link href={`/orders/${receipt.id}`} className="mt-2 inline-block text-sm font-semibold text-brand-700 hover:underline">
          Open receipt
        </Link>
      </div>
    );
  }

  const lines = draft.items.map((item, k) => ({ ...item, quantity: quantities[k] }));
  const chosen = lines.filter((l) => l.quantity > 0);
  const total = chosen.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
  const setQty = (k: number, q: number) =>
    setQuantities((qs) => qs.map((v, i) => (i === k ? Math.max(0, Math.min(q, draft.items[k].available, 99)) : v)));

  function confirm(e: React.FormEvent) {
    e.preventDefault();
    if (!chosen.length) return setError("Add at least one item.");
    if (!customer.name.trim()) return setError("Enter your name.");
    if (!normalizePhone(customer.phone)) return setError("Enter a valid mobile number, e.g. 0917 123 4567.");
    setError("");
    start(async () => {
      const res = await placeOrder({
        storeId: draft.storeId,
        items: chosen.map((l) => ({ productId: l.productId, quantity: l.quantity })),
        name: customer.name,
        phone: customer.phone,
      });
      if (!res.receipt) return setError(res.error ?? "Couldn't place the order.");
      rememberCustomer({ name: customer.name.trim(), phone: customer.phone });
      rememberOrder(res.receipt.id);
      setReceipt(res.receipt);
      onPlaced?.();
    });
  }

  return (
    <form onSubmit={confirm} className="reply-in card w-full max-w-sm rounded-[22px] p-4" aria-label="Order draft">
      <p className="flex items-center gap-2 font-display text-lg font-extrabold">
        <Icon name="receipt" size={20} className="text-brand-700" />
        Your order from {draft.storeName}
      </p>

      <ul className="mt-3 divide-y divide-line">
        {lines.map((l, k) => (
          <li key={l.productId} className={`flex items-center gap-3 py-2.5 ${l.quantity === 0 ? "opacity-50" : ""}`}>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-snug">{l.name}</p>
              <p className="text-xs text-muted">
                {formatPeso(l.unitPrice)} / {l.unit}
              </p>
            </div>
            <div className="flex items-center rounded-full bg-well">
              <button type="button" className="spring size-9 rounded-full text-lg disabled:text-stone-300" onClick={() => setQty(k, l.quantity - 1)} disabled={l.quantity === 0} aria-label={`One less ${l.name}`}>
                −
              </button>
              <span className="w-7 text-center font-display font-black" aria-live="polite">
                {l.quantity}
              </span>
              <button type="button" className="spring size-9 rounded-full text-lg text-brand-700 disabled:text-stone-300" onClick={() => setQty(k, l.quantity + 1)} disabled={l.quantity >= Math.min(l.available, 99)} aria-label={`One more ${l.name}`}>
                +
              </button>
            </div>
          </li>
        ))}
      </ul>
      {draft.notes.length > 0 && (
        <ul className="mt-2 space-y-1 rounded-2xl bg-amber-50 p-3 text-xs text-amber-900">
          {draft.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      )}

      <div className="mt-3 flex items-baseline justify-between border-t border-dashed border-stone-300 pt-3">
        <span className="font-semibold">Total</span>
        <span className="font-display text-2xl font-black">{formatPeso(total)}</span>
      </div>
      <p className="mt-1 flex items-center gap-1.5 text-xs text-brand-800">
        <Icon name="store" size={14} />
        {draft.wallet
          ? `Pay with ${WALLET_LABEL[draft.wallet]} after confirming, or in cash when you pick up.`
          : "Pay in cash at the store when you pick up."}
      </p>

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <label className="text-xs font-semibold text-stone-700">
          Your name
          <input
            className="input mt-1 min-h-10 shadow-none ring-1 ring-line"
            value={customer.name}
            onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
            autoComplete="name"
            maxLength={80}
            required
          />
        </label>
        <label className="text-xs font-semibold text-stone-700">
          Mobile number
          <input
            className="input mt-1 min-h-10 shadow-none ring-1 ring-line"
            value={customer.phone}
            onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
            autoComplete="tel"
            inputMode="tel"
            placeholder="0917 123 4567"
            maxLength={20}
            required
          />
        </label>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
      <button className="btn-primary mt-3 w-full" disabled={pending || !chosen.length}>
        {pending ? "Reserving…" : `Confirm order · ${formatPeso(total)}`}
      </button>
      <p className="mt-2 text-center text-[11px] text-muted">
        The store sets these aside for 24 hours. The store sees your name and number so they can reach you.
      </p>
    </form>
  );
}
