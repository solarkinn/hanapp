"use client";

import { useState } from "react";
import { StockBadge } from "@/components/badges";
import { PiloAvatar } from "@/components/pilo";
import { stockStatus } from "@/lib/stock";

const THRESHOLD = 10;

/** A working stock stepper: each tap changes what customers asking Pilo are told. */
export function OwnerPreview() {
  const [qty, setQty] = useState(6);
  const status = stockStatus(qty, THRESHOLD);
  const answer = {
    in_stock: "Teflon Tape is in stock, ₱15 per roll.",
    few_left: "Teflon Tape, only a few left. ₱15 per roll.",
    out_of_stock: "Ubos na po. Teflon Tape is out of stock.",
  }[status];

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-[26px] bg-white p-4 text-ink">
        <p className="text-xs font-semibold text-muted">Your products</p>
        <div className="mt-2 flex flex-wrap items-center justify-end gap-3">
          <div className="min-w-24 flex-1">
            <p className="font-semibold">Teflon Tape</p>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
              ₱15 / roll <StockBadge status={status} />
            </p>
          </div>
          <div className="flex items-center rounded-full bg-well">
            <button
              className="spring size-11 rounded-full text-xl disabled:text-stone-300"
              onClick={() => setQty((q) => Math.max(0, q - 1))}
              disabled={qty === 0}
              aria-label="Remove one Teflon Tape"
            >
              −
            </button>
            <span className="w-8 text-center font-display text-lg font-black" aria-live="polite">
              {qty}
            </span>
            <button
              className="spring size-11 rounded-full text-xl text-brand-700"
              onClick={() => setQty((q) => q + 1)}
              aria-label="Add one Teflon Tape"
            >
              +
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-end gap-2 pl-2">
        <PiloAvatar size={32} />
        <div className="rounded-[20px] rounded-bl-md bg-white/10 px-4 py-2.5 text-[15px] text-white ring-1 ring-white/15">
          <p className="text-xs font-semibold text-brand-200">What customers see now</p>
          <p key={status} className="reply-in mt-0.5">{answer}</p>
        </div>
      </div>
    </div>
  );
}
