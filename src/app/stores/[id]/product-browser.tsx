"use client";

import { useState } from "react";
import { StockBadge } from "@/components/badges";
import { Icon } from "@/components/icons";
import { formatPeso } from "@/lib/format";
import type { Wallet } from "@/lib/order-types";
import type { StockStatus } from "@/lib/stock";
import { OrderDraftCard } from "./chat/order-draft-card";

export type ShelfProduct = {
  id: string;
  name: string;
  aliases: string[];
  category: string;
  unit: string;
  price: number;
  quantity: number;
  status: StockStatus;
};

const PAGE = 20;
const MAX_LINES = 20; // place_order accepts at most 20 different items

/** Browse a store's shelf, fill a basket, then confirm it with the same card Pilo uses. */
export function ProductBrowser({
  store,
  products,
  initialBasket,
  notes,
}: {
  store: { id: string; name: string; wallet: Wallet | null };
  products: ShelfProduct[];
  initialBasket: Record<string, number>;
  notes: string[];
}) {
  const [basket, setBasket] = useState(initialBasket);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const [reviewing, setReviewing] = useState(false);

  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))].sort();
  const q = query.trim().toLowerCase();
  const matches = products.filter(
    (p) => (!category || p.category === category) && (!q || [p.name, p.category, ...p.aliases].some((t) => t.toLowerCase().includes(q))),
  );
  const lines = products.filter((p) => basket[p.id] > 0);
  const count = lines.reduce((n, p) => n + basket[p.id], 0);
  const total = lines.reduce((t, p) => t + basket[p.id] * p.price, 0);
  const full = lines.length >= MAX_LINES;
  const setQty = (p: ShelfProduct, n: number) => setBasket((b) => ({ ...b, [p.id]: Math.max(0, Math.min(n, p.quantity, 99)) }));

  if (reviewing) {
    return (
      <div>
        <button type="button" className="btn-ghost mb-3 -ml-2 px-3" onClick={() => setReviewing(false)}>
          <Icon name="back" size={16} />
          Back to products
        </button>
        <OrderDraftCard
          draft={{
            storeId: store.id,
            storeName: store.name,
            wallet: store.wallet,
            notes: [],
            items: lines.map((p) => ({ productId: p.id, name: p.name, unit: p.unit, unitPrice: p.price, quantity: basket[p.id], available: p.quantity })),
          }}
          onPlaced={() => setBasket({})}
        />
      </div>
    );
  }

  return (
    <div>
      {notes.length > 0 && (
        <ul role="status" className="mb-3 space-y-1 rounded-2xl bg-amber-50 p-3 text-sm text-amber-900">
          {notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      )}
      <input
        className="input"
        type="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setLimit(PAGE);
        }}
        placeholder="Search this store, e.g. semento"
        aria-label={`Search products at ${store.name}`}
      />
      {categories.length > 1 && (
        <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-2" role="group" aria-label="Product category">
          {["", ...categories].map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => {
                setCategory(c);
                setLimit(PAGE);
              }}
              className={`spring min-h-10 shrink-0 rounded-full px-4 text-sm font-semibold ${category === c ? "bg-brand-700 text-white" : "bg-white text-ink shadow-lift"}`}
            >
              {c || "All"}
            </button>
          ))}
        </div>
      )}

      {matches.length === 0 ? (
        <p className="card mt-3 p-6 text-center text-stone-600">Nothing matches. Try another word, or ask Pilo.</p>
      ) : (
        <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {matches.slice(0, limit).map((p) => {
            const n = basket[p.id] ?? 0;
            return (
              <li key={p.id} className="card flex items-center gap-3 rounded-[22px] p-4">
                <div className="min-w-0 flex-1">
                  <h3 className="font-sans text-sm leading-snug font-semibold tracking-normal">{p.name}</h3>
                  <p className="mt-0.5 text-sm">
                    <b className="font-display font-black">{formatPeso(p.price)}</b> <span className="text-muted">/ {p.unit}</span>
                  </p>
                  <div className="mt-1.5">
                    <StockBadge status={p.status} />
                  </div>
                </div>
                {n > 0 ? (
                  <div className="flex shrink-0 items-center rounded-full bg-well">
                    <button type="button" className="spring size-11 rounded-full text-lg" onClick={() => setQty(p, n - 1)} aria-label={`One less ${p.name}`}>
                      −
                    </button>
                    <span className="w-6 text-center font-display font-black" aria-live="polite">{n}</span>
                    <button
                      type="button"
                      className="spring size-11 rounded-full text-lg text-brand-700 disabled:text-stone-300"
                      onClick={() => setQty(p, n + 1)}
                      disabled={n >= Math.min(p.quantity, 99)}
                      aria-label={`One more ${p.name}`}
                    >
                      +
                    </button>
                  </div>
                ) : (
                  p.quantity > 0 && (
                    <button type="button" className="btn shrink-0 bg-brand-50 px-4 text-brand-800" onClick={() => setQty(p, 1)} disabled={full} aria-label={`Add ${p.name}`}>
                      Add
                    </button>
                  )
                )}
              </li>
            );
          })}
        </ul>
      )}
      {matches.length > limit && (
        <button type="button" className="btn-secondary mt-4 w-full" onClick={() => setLimit(limit + PAGE)}>
          Show more ({matches.length - limit} left)
        </button>
      )}
      {full && <p className="mt-3 text-sm text-amber-900">An order can have up to {MAX_LINES} different items.</p>}

      {count > 0 && (
        <div className="sticky bottom-4 z-20 mt-4">
          <button type="button" className="btn-primary w-full justify-between py-3.5 text-base" onClick={() => setReviewing(true)}>
            <span>
              Review order · {count} item{count === 1 ? "" : "s"}
            </span>
            <span className="font-display font-black">{formatPeso(total)}</span>
          </button>
        </div>
      )}
    </div>
  );
}
