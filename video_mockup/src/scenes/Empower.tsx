import { Easing, Img, Interactive, interpolate, staticFile } from "remotion";
import { useCurrentFrame, useVideoConfig } from "../time";
import { CardboardSign } from "../components/Decor";
import { body, clampOut, display } from "../theme";

// Real Philippine stores (Wikimedia Commons). Credits are shown on screen, as the licenses require.
const TILES = [
  { src: "photos/cavite-owners.jpg", place: "Sari-sari store, Cavite", left: 0, top: 0, width: 760, height: 1080, at: 0, focus: "62% 40%" },
  { src: "photos/plant-seller.jpg", place: "Seedling seller, Bulacan", left: 776, top: 0, width: 560, height: 532, at: 6, focus: "28% 15%" },
  { src: "photos/bakery.jpg", place: "Bakery and sari-sari", left: 1352, top: 0, width: 568, height: 532, at: 12, focus: "50% 50%" },
  { src: "photos/samal-store.jpg", place: "Neighborhood store, Samal", left: 776, top: 548, width: 560, height: 532, at: 18, focus: "50% 45%" },
  { src: "photos/rice-store.jpg", place: "Sari-sari store, Baao", left: 1352, top: 548, width: 568, height: 532, at: 24, focus: "50% 55%" },
];

const EmpowerInner = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  return (
    <>
      {TILES.map((t, i) => (
        <div
          key={t.src}
          style={{
            position: "absolute",
            left: t.left,
            top: t.top,
            width: t.width,
            height: t.height,
            overflow: "hidden",
            opacity: interpolate(frame, [t.at, t.at + 12], [0, 1], clampOut),
            translate: `0px ${interpolate(frame, [t.at, t.at + 20], [60, 0], clampOut)}px`,
          }}
        >
          <Img
            src={staticFile(t.src)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: t.focus,
              scale: String(interpolate(frame, [0, durationInFrames], [1.02, 1.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })),
            }}
          />
          {i > 0 && (
            <div style={{ position: "absolute", left: 24, bottom: 24 }}>
              <CardboardSign tilt={i % 2 ? -3 : 3} size={28}>
                {t.place}
              </CardboardSign>
            </div>
          )}
        </div>
      ))}
      {/* Darken the big tile so the line reads over it */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 760, height: 1080, background: "linear-gradient(to top, rgba(11,59,55,0.95) 10%, rgba(11,59,55,0.55) 45%, rgba(11,59,55,0) 75%)" }} />
      <div style={{ position: "absolute", left: 90, bottom: 110, width: 600 }}>
        <Interactive.Div
          name="Pangarap line"
          style={{
            fontFamily: display,
            fontWeight: 900,
            fontSize: 84,
            lineHeight: 1.02,
            letterSpacing: "-0.02em",
            color: "white",
            opacity: interpolate(frame, [0.8 * fps, 1.3 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            translate: interpolate(frame, [0.8 * fps, 1.6 * fps], ["0px 40px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
          }}
        >
          Maliit man ang tindahan, malaki ang pangarap.
        </Interactive.Div>
        <Interactive.Div
          name="Pangarap subtitle"
          style={{
            fontFamily: body,
            fontSize: 34,
            color: "rgba(255,255,255,0.9)",
            marginTop: 20,
            opacity: interpolate(frame, [1.6 * fps, 2.1 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        >
          Built for the stores that keep every barangay running.
        </Interactive.Div>
      </div>
      <Interactive.Div
        name="Photo credits"
        style={{
          position: "absolute",
          left: 90,
          bottom: 36,
          width: 1740,
          fontFamily: body,
          fontSize: 15,
          color: "rgba(255,255,255,0.8)",
          textShadow: "0 1px 4px rgba(0,0,0,0.8)",
        }}
      >
        Photos (cropped) via Wikimedia Commons: Glen from United States (CC BY 2.0), FBenjr123 (CC BY-SA 4.0), Zirconaut (CC BY-SA 4.0), Burgermac (CC BY 2.0), MarvinBikolano (CC BY-SA 4.0), PaulGorduiz106 (CC BY-SA 4.0), Aerous (CC BY-SA 4.0). Stores shown are not affiliated with Hanapp.
      </Interactive.Div>
    </>
  );
};

/** Real small businesses in a photo mosaic, with the line that says why Hanapp exists. */
export const Empower = Interactive.create({ Component: EmpowerInner, layout: "absolute-fill" });
