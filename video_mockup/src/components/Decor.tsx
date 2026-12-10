// Filipino street-fiesta details and the mascot, shared by several scenes.
import type React from "react";
import { Img, interpolate, staticFile } from "remotion";
import { useCurrentFrame } from "../time";
import { C, clampOut, marker } from "../theme";

const FLAG_COLORS = [C.teal, C.sun, "#e8574a", "#3b82f6", "#ffffff"];

/** Banderitas strung across the top. Flags drop in one after another from `delay`. */
export const Bunting = ({ flags = 30, delay = 0, width = 1920 }: { flags?: number; delay?: number; width?: number }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", top: 0, left: 0, width, height: 120, pointerEvents: "none" }}>
      <svg width={width} height={40} style={{ position: "absolute", top: 0, left: 0 }} viewBox={`0 0 ${width} 40`}>
        <path d={`M0 8 Q${width / 2} 40 ${width} 8`} fill="none" stroke="#6b7280" strokeWidth={2} />
      </svg>
      {Array.from({ length: flags }, (_, i) => {
        const x = (i + 0.5) / flags;
        const sag = 4 * x * (1 - x) * 28;
        const drop = interpolate(frame, [delay + i * 1.2, delay + i * 1.2 + 14], [-90, 0], clampOut);
        return (
          <svg
            key={i}
            width={44}
            height={56}
            viewBox="0 0 22 28"
            style={{ position: "absolute", left: x * width - 22, top: 8 + sag + drop }}
          >
            <path d="M0 0 H22 L11 26 Z" fill={FLAG_COLORS[i % FLAG_COLORS.length]} stroke="rgba(17,24,39,0.1)" />
          </svg>
        );
      })}
    </div>
  );
};

/** A hand-lettered cardboard sign with a strip of tape. */
export const CardboardSign = ({
  children,
  tilt = -3,
  size = 40,
  style,
}: {
  children: React.ReactNode;
  tilt?: number;
  size?: number;
  style?: React.CSSProperties;
}) => (
  <div
    style={{
      position: "relative",
      display: "inline-block",
      background: C.cardboard,
      color: C.cardboardInk,
      fontFamily: marker,
      fontSize: size,
      lineHeight: 1.1,
      padding: `${size * 0.3}px ${size * 0.55}px`,
      borderRadius: 6,
      rotate: `${tilt}deg`,
      boxShadow: "0 18px 30px -16px rgba(59,36,18,0.6)",
      ...style,
    }}
  >
    <div
      style={{
        position: "absolute",
        top: -size * 0.28,
        left: "50%",
        width: size * 1.6,
        height: size * 0.5,
        translate: "-50% 0",
        rotate: "3deg",
        background: "rgba(255,255,255,0.65)",
      }}
    />
    {children}
  </div>
);

/** Pilo the pilandok. `bob` adds the app's idle bob. */
export const Pilo = ({ size, head = false, bob = true, style }: { size: number; head?: boolean; bob?: boolean; style?: React.CSSProperties }) => {
  const frame = useCurrentFrame();
  const [w, h] = head ? [192, 238] : [400, 480];
  return (
    <Img
      src={staticFile(head ? "pilo-head.svg" : "pilo.svg")}
      style={{
        width: size,
        height: (size * h) / w,
        translate: bob ? `0px ${Math.sin(frame / 14) * 4}px` : undefined,
        rotate: bob ? `${Math.sin(frame / 14) * -1}deg` : undefined,
        transformOrigin: "50% 100%",
        ...style,
      }}
    />
  );
};

/** Round Pilo avatar used in the chat. */
export const PiloAvatar = ({ size = 34 }: { size?: number }) => (
  <div style={{ width: size, height: size, borderRadius: size, overflow: "hidden", background: C.tealSoft, flexShrink: 0 }}>
    <Pilo size={size} head bob={false} />
  </div>
);

/** A tapping finger: a soft circle that presses down at `at` and ripples out. */
export const Tap = ({ at, x, y }: { at: number; x: number; y: number }) => {
  const frame = useCurrentFrame();
  const appear = interpolate(frame, [at - 18, at - 6], [0, 1], clampOut);
  const press = interpolate(frame, [at - 4, at, at + 6], [1, 0.82, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ripple = interpolate(frame, [at, at + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const gone = interpolate(frame, [at + 14, at + 24], [1, 0], clampOut);
  return (
    <div style={{ position: "absolute", left: x - 32, top: y - 32, width: 64, height: 64, zIndex: 60, opacity: appear * gone }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 64,
          border: "3px solid rgba(255,255,255,0.9)",
          scale: String(1 + ripple * 0.9),
          opacity: 1 - ripple,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 8,
          borderRadius: 48,
          background: "rgba(17,24,39,0.35)",
          border: "3px solid rgba(255,255,255,0.95)",
          scale: String(press),
        }}
      />
    </div>
  );
};
