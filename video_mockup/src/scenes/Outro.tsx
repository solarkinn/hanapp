import { Easing, Interactive, interpolate } from "remotion";
import { useCurrentFrame, useVideoConfig } from "../time";
import { Bunting, Pilo } from "../components/Decor";
import { body, display, marker } from "../theme";

const OutroInner = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      <Bunting flags={30} delay={0} />
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 90 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <Interactive.Div
            name="Pabili line"
            style={{
              fontFamily: marker,
              fontSize: 170,
              lineHeight: 1,
              color: "#3b2412",
              rotate: "-3deg",
              scale: interpolate(frame, [0, 0.6 * fps], [0.6, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.spring({ damping: 12 }),
                output: "perceptual-scale",
              }),
              opacity: interpolate(frame, [0, 0.3 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}
          >
            Pabili po!
          </Interactive.Div>
          <Interactive.Div
            name="Outro wordmark"
            style={{
              fontFamily: display,
              fontWeight: 900,
              fontSize: 150,
              lineHeight: 1,
              letterSpacing: "-0.04em",
              color: "#0f766e",
              marginTop: 30,
              opacity: interpolate(frame, [0.6 * fps, 1.1 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}
          >
            hanapp
          </Interactive.Div>
          <Interactive.Div
            name="Outro steps"
            style={{
              fontFamily: body,
              fontWeight: 700,
              fontSize: 52,
              color: "#111827",
              marginTop: 24,
              opacity: interpolate(frame, [1.2 * fps, 1.7 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}
          >
            Ask. Reserve. Pick up and pay.
          </Interactive.Div>
          <Interactive.Div
            name="Outro tagline"
            style={{
              fontFamily: body,
              fontWeight: 500,
              fontSize: 44,
              color: "#3b2412",
              marginTop: 14,
              opacity: interpolate(frame, [1.6 * fps, 2.1 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}
          >
            Know if it&apos;s in stock before you go.
          </Interactive.Div>
        </div>
        <Interactive.Div
          name="Waving Pilo"
          style={{
            translate: interpolate(frame, [0.3 * fps, 1 * fps], ["0px 500px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.spring({ damping: 14 }),
            }),
          }}
        >
          <Pilo size={420} />
        </Interactive.Div>
      </div>
    </>
  );
};

/** Closing card: the call to action with Pilo waving goodbye. */
export const Outro = Interactive.create({ Component: OutroInner, layout: "absolute-fill" });
