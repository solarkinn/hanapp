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
      <div className="flex items-center gap-1" aria-busy={pending}>
        <button className="btn-secondary size-10 p-0 text-lg" aria-label={`Remove one ${product.name}`} onClick={() => change({ delta: -1 })} disabled={qty <= 0}>−</button>
        {editing ? (
          <input
            autoFocus
            type="number"
            min={0}
            inputMode="numeric"
            defaultValue={qty}
            aria-label={`Set stock for ${product.name}`}
            className="input h-10 w-20 px-2 text-center"
            onBlur={(e) => {
              setEditing(false);
              const v = Number(e.target.value);
              if (v !== qty) change({ set: v });
            }}
            onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
          />
        ) : (
          <button className="h-10 min-w-14 rounded-xl px-2 text-center font-display text-lg font-semibold hover:bg-stone-100" onClick={() => setEditing(true)} title="Tap to type a number">
            {qty}
          </button>
        )}
        <button className="btn-secondary size-10 p-0 text-lg" aria-label={`Add one ${product.name}`} onClick={() => change({ delta: 1 })}>+</button>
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
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <input className="input flex-1" placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="size-4 accent-brand-700" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} />
          Low stock only ({lowCount})
        </label>
      </div>
      <ul className="card divide-y divide-stone-100">
        {shown.map((p) => {
          const status = stockStatus(p.quantity, p.low_stock_threshold);
          return (
            <li key={p.id} className={`flex items-center gap-3 p-3 ${status !== "in_stock" ? "bg-amber-50/40" : ""}`}>
              <Link href={`/dashboard/products/${p.id}`} className="min-w-0 flex-1">
                <p className="truncate font-semibold hover:text-brand-700">{p.name}</p>
                <p className="text-sm text-stone-600">
                  {formatPeso(Number(p.price))} / {p.unit}
                  {p.category && <span className="text-stone-400"> · {p.category}</span>}
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <StockBadge status={status} />
                  <span className="text-xs text-stone-400">Updated {timeAgo(p.updated_at, now)}</span>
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
