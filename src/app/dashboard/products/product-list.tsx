"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { StockBadge } from "@/components/badges";
import { formatPeso } from "@/lib/format";
import { stockStatus } from "@/lib/stock";
import { timeAgo } from "@/lib/time";
import type { Product } from "@/lib/types";
import { updateStock } from "../actions";

function StockStepper({ product }: { product: Product }) {
  const [qty, setQty] = useState(product.quantity);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  function change(c: { delta: number } | { set: number }) {
    const optimistic = "set" in c ? c.set : qty + c.delta;
    if (optimistic < 0 || !Number.isInteger(optimistic)) return;
    const previous = qty;
    setQty(optimistic);
    setError("");
    start(async () => {
      const res = await updateStock(product.id, c);
      if (res.error) {
        setQty(previous);
        setError(res.error);
      } else if (res.quantity != null) setQty(res.quantity);
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center rounded-full bg-well" aria-busy={pending}>
        <button className="spring size-11 rounded-full text-xl text-ink disabled:text-stone-300" aria-label={`Remove one ${product.name}`} onClick={() => change({ delta: -1 })} disabled={qty <= 0}>−</button>
        {editing ? (
          <input
            autoFocus
            type="number"
            min={0}
            inputMode="numeric"
            defaultValue={qty}
            aria-label={`Set stock for ${product.name}`}
            className="h-10 w-16 rounded-xl bg-white px-2 text-center font-display text-lg font-black outline-none focus:ring-2 focus:ring-brand-600"
            onBlur={(e) => {
              setEditing(false);
              const v = Number(e.target.value);
              if (v !== qty) change({ set: v });
            }}
            onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
          />
        ) : (
          <button className="h-10 min-w-10 rounded-xl px-1 text-center font-display text-lg font-black hover:bg-white" onClick={() => setEditing(true)} title="Tap to type a number">
            {qty}
          </button>
        )}
        <button className="spring size-11 rounded-full text-xl text-brand-700" aria-label={`Add one ${product.name}`} onClick={() => change({ delta: 1 })}>+</button>
      </div>
      {error && <p className="text-xs text-red-700">{error}</p>}
    </div>
  );
}

export function ProductList({ products }: { products: Product[] }) {
  const [q, setQ] = useState("");
  const [lowOnly, setLowOnly] = useState(false);
  const now = useMemo(() => new Date(), []);
  const shown = products.filter((p) => {
    if (lowOnly && p.quantity > p.low_stock_threshold) return false;
    const hay = `${p.name} ${p.aliases.join(" ")} ${p.category}`.toLowerCase();
    return hay.includes(q.toLowerCase().trim());
  });
  const lowCount = products.filter((p) => p.quantity <= p.low_stock_threshold).length;

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input className="input sm:flex-1" placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" />
        <div className="segmented sm:w-72" role="group" aria-label="Filter products">
          {[
            { on: !lowOnly, label: "All", set: false },
            { on: lowOnly, label: `Needs restock (${lowCount})`, set: true },
          ].map((o) => (
            <button
              key={o.label}
              aria-pressed={o.on}
              onClick={() => setLowOnly(o.set)}
              className={`min-h-10 flex-1 rounded-full px-3 ${o.on ? "bg-white text-ink shadow-sm" : "text-stone-600"}`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>
      <ul className="card divide-y divide-line px-4">
        {shown.map((p) => {
          const status = stockStatus(p.quantity, p.low_stock_threshold);
          return (
            <li key={p.id} className="flex items-center gap-3 py-3">
              <Link href={`/dashboard/products/${p.id}`} className="min-w-0 flex-1">
                <p className="truncate font-semibold hover:text-brand-700">{p.name}</p>
                <p className="text-sm text-stone-600">
                  {formatPeso(Number(p.price))} / {p.unit}
                  {p.category && <span className="text-muted"> · {p.category}</span>}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <StockBadge status={status} />
                  <span className="text-xs text-muted">Updated {timeAgo(p.updated_at, now)}</span>
                </div>
              </Link>
              <StockStepper key={`${p.id}:${p.quantity}`} product={p} />
            </li>
          );
        })}
        {shown.length === 0 && <li className="p-6 text-center text-stone-500">No matching products.</li>}
      </ul>
    </div>
  );
}
