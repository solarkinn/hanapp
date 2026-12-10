import { Easing, Interactive, interpolate } from "remotion";
import { useCurrentFrame, useVideoConfig } from "../time";
import { Bunting, CardboardSign, Pilo } from "../components/Decor";
import { body, display } from "../theme";

const IntroInner = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      <Bunting flags={30} delay={4} />
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 70 }}>
        <Interactive.Div
          name="Pilo"
          style={{
            translate: interpolate(frame, [0, 0.8 * fps], ["0px 420px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.spring({ damping: 14 }),
            }),
          }}
        >
          <Pilo size={380} />
        </Interactive.Div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <Interactive.Div
            name="Open sign"
            style={{
              marginBottom: 18,
              scale: interpolate(frame, [1.6 * fps, 2.1 * fps], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.spring({ damping: 12 }),
                output: "perceptual-scale",
              }),
            }}
          >
            <CardboardSign tilt={-5} size={44}>
              Bukas po!
            </CardboardSign>
          </Interactive.Div>
          <Interactive.Div
            name="Wordmark"
            style={{
              fontFamily: display,
              fontWeight: 900,
              fontSize: 230,
              lineHeight: 0.9,
              letterSpacing: "-0.04em",
              color: "#0f766e",
              opacity: interpolate(frame, [0.5 * fps, 1 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              translate: interpolate(frame, [0.5 * fps, 1.2 * fps], ["0px 40px", "0px 0px"], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              }),
            }}
          >
            hanapp
          </Interactive.Div>
          <Interactive.Div
            name="Tagline"
            style={{
              fontFamily: body,
              fontWeight: 600,
              fontSize: 56,
              color: "#3b2412",
              marginTop: 18,
              opacity: interpolate(frame, [1.1 * fps, 1.6 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              translate: interpolate(frame, [1.1 * fps, 1.8 * fps], ["0px 24px", "0px 0px"], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              }),
            }}
          >
            Know if it&apos;s in stock before you go.
          </Interactive.Div>
        </div>
      </div>
    </>
  );
};

/** Fiesta-yellow opener: bunting drops, Pilo pops up, the wordmark and tagline land. */
export const Intro = Interactive.create({ Component: IntroInner, layout: "absolute-fill" });
