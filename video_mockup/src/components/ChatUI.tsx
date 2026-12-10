// Phone chat building blocks, all driven by the current frame so renders are deterministic.
import type React from "react";
import { interpolate } from "remotion";
import { useCurrentFrame } from "../time";
import { C, clampOut, display } from "../theme";
import { PiloAvatar } from "./Decor";

/** Pop-in for a chat item appearing at frame `at` (spring-like overshoot, then settle). */
const usePop = (at: number) => {
  const frame = useCurrentFrame();
  return {
    visible: frame >= at,
    style: {
      opacity: interpolate(frame, [at, at + 6], [0, 1], clampOut),
      translate: `0px ${interpolate(frame, [at, at + 12], [14, 0], clampOut)}px`,
      scale: String(interpolate(frame, [at, at + 12], [0.94, 1], clampOut)),
      transformOrigin: "bottom left",
    } satisfies React.CSSProperties,
  };
};

export const StatusPill = ({ status }: { status: "in" | "few" | "out" }) => {
  const s = {
    in: { bg: C.tealSoft, fg: C.tealDark, label: "In stock" },
    few: { bg: C.amberSoft, fg: C.amber, label: "Few left" },
    out: { bg: C.redSoft, fg: C.red, label: "Out of stock" },
  }[status];
  return (
    <span style={{ background: s.bg, color: s.fg, borderRadius: 999, padding: "4px 10px", fontSize: 12, fontWeight: 700, whiteSpace: "nowrap" }}>
      {s.label}
    </span>
  );
};

export const ChatHeader = ({ store, initials }: { store: string; initials: string }) => (
  <div style={{ padding: "58px 16px 12px", display: "flex", alignItems: "center", gap: 12, background: C.paper }}>
    <div style={{ width: 44, height: 44, borderRadius: 44, background: "rgba(255,255,255,0.8)", display: "grid", placeItems: "center", boxShadow: "0 10px 24px -18px rgba(17,24,39,.35)" }}>
      <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth={2.2} strokeLinecap="round">
        <path d="m15 5-7 7 7 7" />
      </svg>
    </div>
    <div style={{ width: 44, height: 44, borderRadius: 14, background: C.tealSoft, color: C.teal, display: "grid", placeItems: "center", fontFamily: display, fontWeight: 900, fontSize: 15 }}>
      {initials}
    </div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontFamily: display, fontWeight: 800, fontSize: 18 }}>{store}</div>
      <span style={{ background: C.tealSoft, color: C.tealDark, borderRadius: 999, padding: "3px 10px", fontSize: 12, fontWeight: 700 }}>
        ● Open · until 9:00 PM
      </span>
    </div>
  </div>
);

export const UserBubble = ({ at, children }: { at: number; children: React.ReactNode }) => {
  const pop = usePop(at);
  if (!pop.visible) return null;
  return (
    <div style={{ display: "flex", justifyContent: "flex-end", ...pop.style, transformOrigin: "bottom right" }}>
      <div style={{ maxWidth: 260, background: C.teal, color: "white", borderRadius: "20px 20px 6px 20px", padding: "10px 15px", fontSize: 15 }}>{children}</div>
    </div>
  );
};

/** Pilo's three typing dots, shown from `from` until `to`. */
export const PiloTyping = ({ from, to }: { from: number; to: number }) => {
  const frame = useCurrentFrame();
  const pop = usePop(from);
  if (!pop.visible || frame >= to) return null;
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 8, ...pop.style }}>
      <PiloAvatar />
      <div style={{ display: "flex", gap: 6, background: "white", borderRadius: 999, padding: "14px 16px", boxShadow: "0 18px 40px -24px rgba(17,24,39,.28)" }}>
        {[0, 1, 2].map((d) => (
          <span key={d} style={{ width: 8, height: 8, borderRadius: 8, background: "#9ca3af", opacity: 0.35 + 0.65 * Math.abs(Math.sin((frame - from) / 6 - d * 0.6)) }} />
        ))}
      </div>
    </div>
  );
};

export const PiloReply = ({ at, children }: { at: number; children: React.ReactNode }) => {
  const pop = usePop(at);
  if (!pop.visible) return null;
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 8, ...pop.style }}>
      <PiloAvatar />
      <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-start", minWidth: 0, flex: 1 }}>{children}</div>
    </div>
  );
};

export const ReplyText = ({ children }: { children: React.ReactNode }) => (
  <div style={{ background: "white", borderRadius: "20px 20px 20px 6px", padding: "10px 14px", fontSize: 15, lineHeight: 1.35, boxShadow: "0 18px 40px -24px rgba(17,24,39,.28)", maxWidth: 290 }}>
    {children}
  </div>
);

export const ProductCard = ({ name, price, unit, status, note }: { name: string; price: string; unit: string; status: "in" | "few" | "out"; note?: string }) => (
  <div style={{ background: "white", borderRadius: 20, padding: 12, width: 290, boxShadow: "0 18px 40px -24px rgba(17,24,39,.28)" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10, background: C.paper, borderRadius: 16, padding: 10 }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 600, fontSize: 14 }}>{name}</div>
        <div style={{ marginTop: 3, display: "flex", alignItems: "baseline", gap: 4 }}>
          <span style={{ fontFamily: display, fontWeight: 900, fontSize: 16 }}>{price}</span>
          <span style={{ fontSize: 12, color: C.muted }}>/ {unit}</span>
        </div>
      </div>
      <StatusPill status={status} />
    </div>
    {note && <div style={{ fontSize: 11, color: C.muted, marginTop: 6 }}>{note}</div>}
  </div>
);

type Typed = { text: string; typeFrom: number; sendAt: number };

/** The message box: types each message from its `typeFrom` and clears it at `sendAt`. */
export const InputBar = ({ messages, placeholder = "Ask Pilo about stock…" }: { messages: Typed[]; placeholder?: string }) => {
  const frame = useCurrentFrame();
  // The message being typed now, or the next one to send (for the send-button press).
  const active = messages.find((m) => frame < m.sendAt + 6) ?? messages[messages.length - 1];
  const { text, typeFrom, sendAt } = active;
  const typing = frame >= typeFrom && frame < sendAt;
  const chars = Math.floor(interpolate(frame, [typeFrom, sendAt - 8], [0, text.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const shown = typing ? text.slice(0, chars) : "";
  const sendPress = interpolate(frame, [sendAt - 4, sendAt, sendAt + 5], [1, 0.85, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 14, right: 14, bottom: 22, display: "flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,0.85)", border: "1px solid rgba(255,255,255,0.7)", borderRadius: 999, padding: "4px 4px 4px 18px", boxShadow: "0 10px 24px -18px rgba(17,24,39,.35)", zIndex: 40 }}>
      <div style={{ flex: 1, fontSize: 16, height: 44, display: "flex", alignItems: "center", color: shown ? C.ink : "#a8a29e", whiteSpace: "nowrap", overflow: "hidden" }}>
        {shown || placeholder}
        {typing && <span style={{ width: 2, height: 20, background: C.teal, marginLeft: 2, opacity: Math.floor(frame / 8) % 2 ? 0 : 1 }} />}
      </div>
      <div style={{ width: 44, height: 44, borderRadius: 44, background: C.teal, display: "grid", placeItems: "center", scale: String(sendPress) }}>
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.4} strokeLinecap="round">
          <path d="M12 19V5 M6 11l6-6 6 6" />
        </svg>
      </div>
    </div>
  );
};
