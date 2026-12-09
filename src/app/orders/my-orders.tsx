"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Pilo } from "@/components/pilo";
import { OrderStatusPill } from "@/components/receipt";
import { formatPeso } from "@/lib/format";
import { savedOrderIds } from "@/lib/order-device";
import type { Receipt } from "@/lib/order-types";
import { formatDateTime } from "@/lib/time";
import { listOrders } from "./actions";

export function MyOrders() {
  const [orders, setOrders] = useState<Receipt[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    listOrders(savedOrderIds())
      .then(setOrders)
      .catch(() => setFailed(true));
  }, []);

  if (failed) return <p className="card p-6 text-center text-stone-600">Your orders couldn&apos;t load. Refresh to try again.</p>;
  if (!orders) {
    return (
      <div className="space-y-3" aria-busy="true">
        {[0, 1].map((i) => (
          <div key={i} className="card h-24 animate-pulse" />
        ))}
      </div>
    );
  }
  if (!orders.length) {
    return (
      <div className="card flex flex-col items-center p-8 text-center">
        <Pilo size={110} idle />
        <p className="mt-3 font-display text-xl font-extrabold">No orders yet</p>
        <p className="mt-1 max-w-sm text-sm text-stone-600">
          Open a store&apos;s chat and tell Pilo &ldquo;Pabili po…&rdquo; to set items aside. You pay when you pick them up.
        </p>
        <Link href="/stores" className="btn-primary mt-5">
          Find a store
        </Link>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {orders.map((o) => (
        <li key={o.id}>
          <Link href={`/orders/${o.id}`} className="card spring flex items-center gap-4 p-4">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{o.store.name}</p>
              <p className="text-sm text-muted">
                {o.code} · {formatDateTime(o.createdAt)} · {o.items.reduce((n, i) => n + i.quantity, 0)} items
              </p>
              <div className="mt-2">
                <OrderStatusPill status={o.status} />
              </div>
            </div>
            <span className="font-display text-lg font-black">{formatPeso(o.total)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
