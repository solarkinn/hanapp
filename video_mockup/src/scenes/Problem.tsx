import { Easing, Img, Interactive, interpolate, staticFile } from "remotion";
import { useCurrentFrame, useVideoConfig } from "../time";
import { CardboardSign } from "../components/Decor";
import { body, display } from "../theme";

const ProblemInner = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  return (
    <>
      {/* Real store photo, slowly pushing in */}
      <div style={{ position: "absolute", right: 120, top: 150, width: 720, height: 780, borderRadius: 40, overflow: "hidden", boxShadow: "0 50px 100px -40px rgba(0,0,0,.6)" }}>
        <Img
          name="Kiosk photo"
          src={staticFile("photos/kiosk.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            scale: interpolate(frame, [0, durationInFrames], [1.04, 1.16], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        />
      </div>
      <Interactive.Div
        name="Cat polaroid"
        style={{
          position: "absolute",
          right: 70,
          top: 110,
          width: 230,
          padding: 10,
          paddingBottom: 34,
          background: "white",
          rotate: "7deg",
          boxShadow: "0 24px 40px -20px rgba(0,0,0,.6)",
          opacity: interpolate(frame, [0.4 * fps, 0.9 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        <Img src={staticFile("photos/store-cat.jpg")} style={{ width: 210, height: 210, objectFit: "cover" }} />
      </Interactive.Div>

      <div style={{ position: "absolute", left: 140, top: 0, bottom: 0, width: 860, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <Interactive.Div
          name="Problem headline"
          style={{
            fontFamily: display,
            fontWeight: 900,
            fontSize: 104,
            lineHeight: 1.02,
            letterSpacing: "-0.03em",
            color: "white",
            opacity: interpolate(frame, [0, 0.5 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            translate: interpolate(frame, [0, 0.8 * fps], ["0px 40px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
          }}
        >
          You walk all the way to the store…
        </Interactive.Div>
        <Interactive.Div
          name="Sold out sign"
          style={{
            marginTop: 60,
            alignSelf: "flex-start",
            scale: interpolate(frame, [2.2 * fps, 2.7 * fps], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.spring({ damping: 11 }),
              output: "perceptual-scale",
            }),
          }}
        >
          <CardboardSign tilt={-4} size={110}>
            &ldquo;Ubos na po.&rdquo;
          </CardboardSign>
        </Interactive.Div>
        <Interactive.Div
          name="Translation"
          style={{
            fontFamily: body,
            fontSize: 44,
            color: "rgba(255,255,255,0.85)",
            marginTop: 40,
            opacity: interpolate(frame, [3 * fps, 3.5 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        >
          Sold out. A wasted trip.
        </Interactive.Div>
      </div>
    </>
  );
};

/** The everyday problem, shown on a real sari-sari store. */
export const Problem = Interactive.create({ Component: ProblemInner, layout: "absolute-fill" });
