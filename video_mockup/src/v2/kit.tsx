// Shared helpers for the v2 film. Everything is timed in seconds on one clock (see useT).
import type React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, display } from "../theme";

/** Seconds since the start of the film. */
export const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};
export const usePortrait = () => {
  const { width, height } = useVideoConfig();
  return height > width;
};

export const out = Easing.bezier(0.16, 1, 0.3, 1);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);
export const back = Easing.bezier(0.34, 1.56, 0.64, 1);
export const linear = Easing.linear;

/** Clamped interpolation between two moments. */
export const k = (t: number, [a, b]: [number, number], [from, to]: [number, number], easing: (n: number) => number = out) =>
  interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

export const peso = (n: number) => `₱${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const PATHS = {
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M20 20l-4-4",
  pin: "M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z M12 7a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z",
  user: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M4 21c1-4 4-6 8-6s7 2 8 6",
  store: "M4 9h16v11H4z M3 9l2-5h14l2 5 M10 20v-5h4v5",
  chat: "M5 18l-1 3 4-1.5A9 9 0 1 0 5 18z",
  home: "M4 11 12 4l8 7v9H4z",
  box: "M4 7.5 12 4l8 3.5v9L12 20l-8-3.5z M4 7.5l8 3.5 8-3.5 M12 11v9",
  receipt: "M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6 M9 12h6",
  report: "M7 3h7l5 5v13H7z M14 3v5h5 M10 13h6 M10 17h4",
  back: "m15 5-7 7 7 7",
  send: "M12 19V5 M6 11l6-6 6 6",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7v5l3 2",
  heart: "M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.2 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z",
  wallet: "M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z M4 7l11-3v3 M16 13.5h.01",
  check: "M5 12.5l4.5 4.5L19 7.5",
  bell: "M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z M10 20a2 2 0 0 0 4 0",
} as const;
export type IconName = keyof typeof PATHS;

export const Icon = ({ name, size = 20, color = "currentColor", fill = "none", width = 2 }: { name: IconName; size?: number; color?: string; fill?: string; width?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, display: "block" }}>
    <path d={PATHS[name]} />
  </svg>
);

export const SHADOW = "0 18px 40px -24px rgba(17,24,39,.32)";
export const card: React.CSSProperties = { background: "white", borderRadius: 24, boxShadow: SHADOW };
export const num: React.CSSProperties = { fontFamily: display, fontWeight: 900 };
export const head: React.CSSProperties = { fontFamily: display, fontWeight: 800, letterSpacing: "-0.015em" };

export const Pill = ({ bg = C.tealSoft, fg = C.tealDark, children, style }: { bg?: string; fg?: string; children: React.ReactNode; style?: React.CSSProperties }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 5, background: bg, color: fg, borderRadius: 999, padding: "4px 10px", fontSize: 12, fontWeight: 700, whiteSpace: "nowrap", ...style }}>{children}</span>
);
export const Dot = () => <span style={{ width: 7, height: 7, borderRadius: 7, background: "#0d9488" }} />;

/** A teal pill button that dips when tapped at `at`. */
export const Btn = ({ at = 1e9, children, style }: { at?: number; children: React.ReactNode; style?: React.CSSProperties }) => {
  const t = useT();
  const s = t < at ? k(t, [at - 0.12, at], [1, 0.94]) : k(t, [at, at + 0.3], [0.94, 1], back);
  return (
    <div style={{ height: 46, borderRadius: 999, background: C.teal, color: "white", fontWeight: 700, fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transform: `scale(${s})`, ...style }}>
      {children}
    </div>
  );
};

/** A fingertip that glides in, presses at `at`, and ripples. Coordinates are in screen pixels. */
export const Touch = ({ at, x, y }: { at: number; x: number; y: number }) => {
  const t = useT();
  if (t < at - 0.5 || t > at + 0.6) return null;
  const enter = k(t, [at - 0.45, at - 0.08], [0, 1]);
  const press = t < at ? k(t, [at - 0.1, at], [1, 0.78]) : k(t, [at, at + 0.2], [0.78, 1]);
  const ripple = k(t, [at, at + 0.5], [0, 1]);
  return (
    <div style={{ position: "absolute", left: x - 30 + (1 - enter) * 40, top: y - 30 + (1 - enter) * 70, width: 60, height: 60, zIndex: 60, opacity: enter * k(t, [at + 0.25, at + 0.5], [1, 0]) }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 60, border: `3px solid ${C.sun}`, transform: `scale(${0.7 + ripple * 1.5})`, opacity: t < at ? 0 : 1 - ripple }} />
      <div style={{ position: "absolute", inset: 8, borderRadius: 60, background: "rgba(17,24,39,.32)", border: "3px solid white", boxShadow: "0 6px 16px rgba(17,24,39,.35)", transform: `scale(${press})` }} />
    </div>
  );
};

/** A full screen that slides in like an iOS push (or sheet) at `at`. */
export const Screen = ({ at, until = 1e9, from = "right", children, bg = C.paper }: { at: number; until?: number; from?: "right" | "bottom" | "none"; children: React.ReactNode; bg?: string }) => {
  const t = useT();
  if (t < at || t > until) return null;
  const p = from === "none" ? 0 : k(t, [at, at + 0.55], [100, 0]);
  return (
    <div style={{ position: "absolute", inset: 0, background: bg, overflow: "hidden", transform: from === "bottom" ? `translateY(${p}%)` : `translateX(${p}%)`, boxShadow: "0 0 40px rgba(17,24,39,.18)" }}>{children}</div>
  );
};
