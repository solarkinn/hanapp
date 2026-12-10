// Hanapp's look, matching the app: teal accent, light ground, fiesta yellow, rounded type.
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";
import { loadFont as loadMarker } from "@remotion/google-fonts/PermanentMarker";
import { Easing } from "remotion";

export const display = loadNunito("normal", { weights: ["700", "800", "900"], subsets: ["latin"] }).fontFamily;
export const body = loadInter("normal", { weights: ["400", "500", "600", "700"], subsets: ["latin"] }).fontFamily;
export const marker = loadMarker("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;

export const C = {
  teal: "#0f766e",
  tealDark: "#0b5e57",
  deep: "#0b3b37",
  tealSoft: "#e6f2f1",
  sun: "#ffcf4a",
  ink: "#111827",
  muted: "#6b7280",
  paper: "#f6f8f8",
  well: "#f1f4f3",
  line: "#eef1f0",
  amberSoft: "#fef3c7",
  amber: "#92400e",
  redSoft: "#fee2e2",
  red: "#b91c1c",
  cardboard: "#d9a86c",
  cardboardInk: "#3b2412",
};

/** The app's "spring out" curve for entrances. */
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

/** Clamp-both-ends interpolation options with the house easing. */
export const clampOut = { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut } as const;
