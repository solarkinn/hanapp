import type { ReactNode } from "react";

const FLAG_COLORS = ["#0f766e", "#ffc93c", "#e8574a", "#3b82f6", "#ffffff"];

/** Banderitas: the fiesta bunting strung across Filipino streets. Decorative. */
export function Bunting({ flags = 22, className = "" }: { flags?: number; className?: string }) {
  return (
    <div aria-hidden className={`relative h-10 overflow-hidden ${className}`}>
      <svg className="absolute inset-x-0 top-0 h-3 w-full" preserveAspectRatio="none" viewBox="0 0 100 10">
        <path d="M0 2 Q50 9 100 2" fill="none" stroke="#6b7280" strokeWidth="0.4" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="absolute inset-x-0 top-[3px] flex justify-between px-1">
        {Array.from({ length: flags }, (_, i) => {
          // Follow the string's sag so the flags hang from it.
          const x = (i + 0.5) / flags;
          const sag = 4 * x * (1 - x) * 7;
          return (
            <svg key={i} width="22" height="28" viewBox="0 0 22 28" style={{ marginTop: sag }} className="shrink-0">
              <path d="M0 0 H22 L11 26 Z" fill={FLAG_COLORS[i % FLAG_COLORS.length]} stroke="rgb(17 24 39 / 0.08)" />
            </svg>
          );
        })}
      </div>
    </div>
  );
}

/** A hand-lettered cardboard sign held up with tape, like the ones on every tindahan grille. */
export function CardboardSign({
  children,
  tilt = -3,
  className = "",
}: {
  children: ReactNode;
  tilt?: number;
  className?: string;
}) {
  return (
    <span
      className={`relative inline-block rounded-[3px] bg-[#d9a86c] px-3 py-1.5 font-marker text-[#3b2412] shadow-[0_6px_14px_-8px_rgb(59_36_18/0.6)] ${className}`}
      style={{ transform: `rotate(${tilt}deg)` }}
    >
      <span aria-hidden className="absolute -top-2 left-1/2 h-4 w-10 -translate-x-1/2 rotate-2 bg-white/60" />
      {children}
    </span>
  );
}

/** Striped awning with a scalloped edge. */
export function Awning() {
  return (
    <div aria-hidden className="relative">
      <div className="h-12 rounded-t-[26px] bg-[repeating-linear-gradient(90deg,#0f766e_0_36px,#ffffff_36px_72px)] shadow-[inset_0_-8px_12px_-8px_rgb(0_0_0/0.25)]" />
      <div className="h-4 bg-[radial-gradient(circle_at_18px_0,#0f766e_17px,transparent_18px),radial-gradient(circle_at_54px_0,#ffffff_17px,transparent_18px)] bg-size-[72px_16px] bg-repeat-x" />
    </div>
  );
}
