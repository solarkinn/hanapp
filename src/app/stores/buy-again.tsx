"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { listOrders } from "@/app/orders/actions";
import { Icon } from "@/components/icons";
import { formatPeso } from "@/lib/format";
import { savedOrderIds } from "@/lib/order-device";
import type { Receipt } from "@/lib/order-types";

const itemsLine = (o: Receipt) => o.items.map((i) => `${i.quantity} × ${i.name}`).join(", ");

/** The customer's open order and the last thing they bought from each store. Hidden for new customers. */
export function BuyAgain() {
  const [orders, setOrders] = useState<Receipt[]>([]);
  useEffect(() => {
    listOrders(savedOrderIds())
      .then(setOrders)
      .catch(() => {}); // A shortcut only: My orders shows the error.
  }, []);

  const open = orders.filter((o) => o.status === "pending").slice(0, 2);
  const again = [...new Map(orders.filter((o) => o.status === "completed").reverse().map((o) => [o.store.id, o])).values()]
    .reverse()
    .slice(0, 6);
  if (!open.length && !again.length) return null;

  return (
    <section aria-label="Your orders" className="mt-6">
      <h2 className="text-lg">Pick up where you left off</h2>
      <ul className="-mx-4 mt-3 flex snap-x gap-3 overflow-x-auto px-4 pb-4">
        {[...open, ...again].map((o) => (
          <li key={o.id} className="w-64 shrink-0 snap-start">
            <Link
              href={o.status === "pending" ? `/orders/${o.id}` : `/stores/${o.store.id}?again=${o.id}#products`}
              className="card spring flex h-full flex-col gap-1 p-4"
            >
              <span className="flex items-center gap-1.5 text-xs font-semibold text-brand-700">
                <Icon name={o.status === "pending" ? "clock" : "receipt"} size={14} />
                {o.status === "pending" ? "Waiting for pickup" : "Order again"}
              </span>
              <span className="font-semibold">{o.store.name}</span>
              <span className="line-clamp-2 text-sm text-stone-600">{itemsLine(o)}</span>
              <span className="mt-auto pt-1 font-display font-black">{formatPeso(o.total)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
