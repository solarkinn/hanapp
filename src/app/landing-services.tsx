"use client";

import { useState } from "react";
import { Icon, type IconName } from "@/components/icons";

type Feature = { icon: IconName; title: string; body: string };

// What Hanapp actually does today, from each side of the counter.
const AUDIENCES: { id: string; label: string; features: Feature[] }[] = [
  {
    id: "customer",
    label: "Para sa customer",
    features: [
      { icon: "box", title: "Check stock", body: "In stock, few left or out of stock, straight from the shelf." },
      { icon: "tag", title: "See the price", body: "Know how much before you bring your wallet." },
      { icon: "language", title: "Ask in Taglish", body: "Typos and nicknames like \"semento\" still work." },
      { icon: "pin", title: "Stores near you", body: "Filter by city or use your location." },
      { icon: "clock", title: "Store hours", body: "See if they're open right now." },
      { icon: "phone", title: "Contact the store", body: "Call, text or message when you need to." },
    ],
  },
  {
    id: "store",
    label: "Para sa tindahan",
    features: [
      { icon: "box", title: "One-tap stock", body: "Tap + or − as deliveries arrive and items sell." },
      { icon: "receipt", title: "Record sales", body: "Stock goes down by itself, with undo." },
      { icon: "bell", title: "Low-stock alerts", body: "Know what to restock before you run out." },
      { icon: "report", title: "Daily Sales Report", body: "A PDF of the day's sales at closing." },
      { icon: "upload", title: "Import your list", body: "Bring products in from CSV or Excel." },
      { icon: "store", title: "Your store page", body: "Hours, location and contact details in one place." },
    ],
  },
];

export function LandingServices() {
  const [active, setActive] = useState(AUDIENCES[0].id);
  const audience = AUDIENCES.find((a) => a.id === active) ?? AUDIENCES[0];

  return (
    <div>
      <div className="segmented w-full max-w-sm" role="tablist" aria-label="Who it's for">
        {AUDIENCES.map((a) => (
          <button
            key={a.id}
            role="tab"
            id={`tab-${a.id}`}
            aria-selected={a.id === active}
            aria-controls="services-panel"
            onClick={() => setActive(a.id)}
            className={`min-h-11 flex-1 rounded-full px-4 transition-colors ${
              a.id === active ? "bg-brand-700 text-white shadow-sm" : "text-stone-600 hover:text-ink"
            }`}
          >
            {a.label}
          </button>
        ))}
      </div>

      <ul
        id="services-panel"
        role="tabpanel"
        aria-labelledby={`tab-${audience.id}`}
        className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3"
      >
        {audience.features.map((f) => (
          <li key={`${audience.id}-${f.title}`} className="reply-in card flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:p-5">
            <span className="tile size-12 shrink-0 rounded-2xl bg-brand-50 shadow-none">
              <Icon name={f.icon} size={22} />
            </span>
            <span>
              <span className="block font-semibold">{f.title}</span>
              <span className="mt-0.5 block text-sm text-stone-600">{f.body}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
