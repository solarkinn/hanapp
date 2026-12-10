import { interpolate } from "remotion";
import { useCurrentFrame } from "../time";
import { body, C, clampOut } from "../theme";

/** Selling points that slide in one after another, starting at `from`, `gap` frames apart. */
export const Points = ({ items, from, gap = 14, dark = false }: { items: string[]; from: number; gap?: number; dark?: boolean }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22, marginTop: 48 }}>
      {items.map((text, i) => {
        const at = from + i * gap;
        return (
          <div
            key={text}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 20,
              fontFamily: body,
              fontWeight: 600,
              fontSize: 44,
              color: dark ? "white" : C.ink,
              opacity: interpolate(frame, [at, at + 10], [0, 1], clampOut),
              translate: `${interpolate(frame, [at, at + 16], [-40, 0], clampOut)}px 0px`,
            }}
          >
            <span
              style={{
                width: 52,
                height: 52,
                borderRadius: 52,
                flexShrink: 0,
                display: "grid",
                placeItems: "center",
                background: dark ? C.sun : C.tealSoft,
              }}
            >
              <svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke={dark ? C.cardboardInk : C.teal} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            </span>
            {text}
          </div>
        );
      })}
    </div>
  );
};
