"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { StockBadge } from "@/components/badges";
import { PiloAvatar } from "@/components/pilo";
import { StoreAvatar } from "@/components/store-avatar";
import { formatPeso } from "@/lib/format";
import type { StockStatus } from "@/lib/stock";

type Exchange = {
  question: string;
  reply: string;
  product: { name: string; price: number; unit: string; status: StockStatus };
};

// The demo questions from the README, answered the way the real chat answers them.
const EXCHANGES: Exchange[] = [
  {
    question: "May 2-inch PVC pipe kayo?",
    reply: "Meron po! Here's what's on the shelf:",
    product: { name: 'PVC Pipe 2" (10 ft)', price: 185, unit: "pc", status: "in_stock" },
  },
  {
    question: "teplon tape?",
    reply: "Teflon Tape, only a few left. Better go early!",
    product: { name: "Teflon Tape", price: 15, unit: "roll", status: "few_left" },
  },
  {
    question: "May 1/2 inch pipe pa ba?",
    reply: 'Ubos na po. PVC Elbow 2" and Teflon Tape are in stock.',
    product: { name: 'PVC Pipe 1/2" (10 ft)', price: 85, unit: "pc", status: "out_of_stock" },
  },
  {
    question: "magkano semento?",
    reply: "Portland Cement is ₱265 per bag:",
    product: { name: "Portland Cement 40kg", price: 265, unit: "bag", status: "in_stock" },
  },
];

type Phase = "asking" | "thinking" | "answered";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const prefersReducedMotion = () => window.matchMedia(REDUCED_MOTION).matches;
function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** A looping chat between a customer and Pilo. Stops on the first answer when motion is reduced. */
export function LandingDemo() {
  const [index, setIndex] = useState(0);
  // Open on a complete answer so the first thing visitors see is the result, then start cycling.
  const [step, setStep] = useState<Phase>("answered");
  const [count, setCount] = useState(EXCHANGES[0].question.length);
  const still = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, () => false);
  const ex = EXCHANGES[index];
  // With reduced motion, show each exchange complete and only change it on request.
  const phase = still ? "answered" : step;
  const typed = still ? ex.question.length : count;

  useEffect(() => {
    if (still) return;
    let t: ReturnType<typeof setTimeout>;
    if (phase === "asking") {
      t =
        typed < ex.question.length
          ? setTimeout(() => setCount((n) => n + 1), 45)
          : setTimeout(() => setStep("thinking"), 350);
    } else if (phase === "thinking") {
      t = setTimeout(() => setStep("answered"), 1100);
    } else {
      t = setTimeout(() => show((index + 1) % EXCHANGES.length), 3400);
    }
    return () => clearTimeout(t);
  }, [phase, typed, index, still, ex.question.length]);

  function show(i: number) {
    setIndex(i);
    setCount(0);
    setStep("asking");
  }

  return (
    <div className="card relative min-w-0 rounded-[32px] p-4 sm:p-5">
      <p className="sr-only">
        Example: a customer asks &ldquo;May 2-inch PVC pipe kayo?&rdquo; and Pilo replies that PVC Pipe 2 inch is in stock
        at ₱185 per piece.
      </p>
      <div aria-hidden className="flex min-h-[262px] flex-col gap-3">
        <div className="flex items-center gap-2.5 border-b border-line pb-3">
          <StoreAvatar name="Mang Ben Hardware" size="sm" />
          <div className="min-w-0">
            <p className="text-sm font-semibold">Mang Ben Hardware</p>
            <p className="text-xs text-muted">Answers from live inventory</p>
          </div>
        </div>

        <div className="max-w-[85%] self-end rounded-[20px] rounded-br-md bg-brand-700 px-4 py-2.5 text-[15px] text-white">
          {ex.question.slice(0, typed)}
          {phase === "asking" && <span className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 animate-blink-dot bg-white" />}
        </div>

        {phase !== "asking" && (
          <div className="flex items-end gap-2">
            <PiloAvatar size={32} idle={phase === "thinking"} />
            {phase === "thinking" ? (
              <div className="flex gap-1.5 rounded-full bg-well px-4 py-3.5">
                {[0, 1, 2].map((d) => (
                  <span key={d} className="size-2 animate-blink-dot rounded-full bg-stone-400" style={{ animationDelay: `${d * 0.2}s` }} />
                ))}
              </div>
            ) : (
              <div key={index} className="reply-in flex max-w-[88%] flex-col gap-2.5 rounded-[20px] rounded-bl-md bg-well p-3">
                <p className="text-[15px]">{ex.reply}</p>
                <div className="flex items-center gap-3 rounded-2xl bg-white p-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-snug font-semibold">{ex.product.name}</p>
                    <p className="mt-0.5 flex items-baseline gap-1">
                      <span className="font-display text-base font-black">{formatPeso(ex.product.price)}</span>
                      <span className="text-xs text-muted">/ {ex.product.unit}</span>
                    </p>
                  </div>
                  <StockBadge status={ex.product.status} />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-2 flex justify-center gap-1" role="group" aria-label="Example questions">
        {EXCHANGES.map((e, i) => (
          <button
            key={e.question}
            onClick={() => show(i)}
            aria-label={`Show example: ${e.question}`}
            aria-current={i === index ? "true" : undefined}
            className="grid size-6 place-items-center rounded-full"
          >
            <span className={`block h-1.5 rounded-full transition-all duration-300 ${i === index ? "w-5 bg-brand-700" : "w-1.5 bg-stone-300"}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
