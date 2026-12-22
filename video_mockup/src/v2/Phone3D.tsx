// A phone with real thickness, built from stacked CSS layers so it can turn in 3D.
import type React from "react";
import { body, C } from "../theme";
import { inOut, k, useT } from "./kit";

/** Center position in the frame, scale, and tilt in degrees. */
export type Pose = { x: number; y: number; s: number; rx: number; ry: number; rz: number };
export type Move = { at: number; d: number; to: Partial<Pose> };

/** Where the phone is at `t`: it starts at `start` and blends into each move in turn. */
export const poseAt = (t: number, start: Pose, moves: Move[]): Pose => {
  const p = { ...start };
  for (const m of moves) {
    if (t <= m.at) break;
    const w = k(t, [m.at, m.at + m.d], [0, 1], inOut);
    for (const key of Object.keys(m.to) as (keyof Pose)[]) p[key] += ((m.to[key] ?? 0) - p[key]) * w;
  }
  return p;
};

const DEPTH = 12;

export const Phone3D = ({ pose, phase = 0, time, children, lift }: { pose: Pose; phase?: number; time: string; children: React.ReactNode; lift?: React.ReactNode }) => {
  const t = useT();
  const drift = Math.sin(t * 1.15 + phase);
  const { x, y, s, rx, ry, rz } = pose;
  return (
    <div
      style={{
        position: "absolute", left: -209, top: -436, width: 418, height: 872, transformStyle: "preserve-3d",
        transform: `translate3d(${x}px, ${y + drift * 5}px, 0) scale(${s}) rotateX(${rx + drift * 0.6}deg) rotateY(${ry + Math.cos(t * 0.9 + phase) * 1.4}deg) rotateZ(${rz}deg)`,
      }}
    >
      {Array.from({ length: DEPTH }, (_, i) => DEPTH - i).map((i) => (
        <div
          key={i}
          style={{
            position: "absolute", inset: 0, borderRadius: 64, transform: `translateZ(${-i * 2.2}px)`,
            background: i === 1 || i === DEPTH ? "#66736f" : "linear-gradient(120deg, #a9b5b1, #56625e 40%, #8b9793)",
            boxShadow: i === DEPTH ? "0 70px 110px -20px rgba(6,40,37,.5), 0 20px 40px -10px rgba(6,40,37,.3)" : undefined,
          }}
        />
      ))}
      {[[-3, 170, 34], [-3, 232, 62], [-3, 306, 62], [417, 250, 96]].map(([left, top, height]) => (
        <div key={`${left}-${top}`} style={{ position: "absolute", left, top, width: 4, height, borderRadius: 3, background: "#7c8985", transform: "translateZ(-13px)" }} />
      ))}
      <div style={{ position: "absolute", inset: 0, borderRadius: 64, background: "#0c1110", boxShadow: "inset 0 0 0 2px #4b5754" }} />
      <div style={{ position: "absolute", left: 14, top: 14, width: 390, height: 844, borderRadius: 50, overflow: "hidden", background: C.paper, fontFamily: body, color: C.ink, fontSize: 14, lineHeight: 1.35 }}>
        {children}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 50, zIndex: 50, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 30px 0 40px", fontWeight: 700, fontSize: 15 }}>
          <span>{time}</span>
          <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <svg width={18} height={12} viewBox="0 0 18 12" fill={C.ink}><rect y={8} width={3} height={4} rx={1} /><rect x={5} y={5.5} width={3} height={6.5} rx={1} /><rect x={10} y={3} width={3} height={9} rx={1} /><rect x={15} width={3} height={12} rx={1} /></svg>
            <span style={{ width: 25, height: 12, borderRadius: 4, border: `1.5px solid ${C.ink}`, padding: 1.5, boxSizing: "border-box" }}><span style={{ display: "block", width: "80%", height: "100%", borderRadius: 1.5, background: C.ink }} /></span>
          </span>
        </div>
        <div style={{ position: "absolute", top: 12, left: 137, width: 116, height: 33, borderRadius: 20, background: "#000", zIndex: 51 }} />
        {/* Light sliding over the glass as the phone turns */}
        <div style={{ position: "absolute", inset: 0, zIndex: 70, background: `linear-gradient(${112 + ry}deg, rgba(255,255,255,0) ${28 + ry * 1.4}%, rgba(255,255,255,.16) ${40 + ry * 1.4}%, rgba(255,255,255,0) ${52 + ry * 1.4}%)` }} />
      </div>
      {lift}
    </div>
  );
};

/** A card that lifts off the screen toward the viewer. Coordinates are in phone pixels. */
export const Lift = ({ at, until, x, y, width, tilt = 0, children }: { at: number; until: number; x: number; y: number; width: number; tilt?: number; children: React.ReactNode }) => {
  const t = useT();
  if (t < at || t > until + 0.4) return null;
  const p = k(t, [at, at + 0.6], [0, 1]);
  const gone = k(t, [until, until + 0.35], [1, 0]);
  return (
    <div style={{ position: "absolute", left: x, top: y, width, transform: `translate3d(0, ${(1 - p) * 50 + Math.sin(t * 1.7 + x) * 4}px, ${20 + p * 60}px) rotateZ(${tilt * p}deg) scale(${(0.8 + 0.2 * p) * (0.9 + 0.1 * gone)})`, opacity: Math.min(k(t, [at, at + 0.2], [0, 1]), gone), fontFamily: body, color: C.ink, background: "white", borderRadius: 24, padding: 16, boxSizing: "border-box", boxShadow: "0 40px 70px -24px rgba(6,40,37,.55), 0 6px 18px -6px rgba(6,40,37,.25)" }}>
      {children}
    </div>
  );
};
