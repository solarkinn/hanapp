import { Audio } from "@remotion/media";
import { interpolate, staticFile } from "remotion";
import { useCurrentFrame, useVideoConfig } from "./time";
import { LINES } from "./VoiceOver";

// "Carefree" by Kevin MacLeod (incompetech.com), licensed CC BY 4.0: credit is shown in the outro.
const MUSIC = "music/carefree.mp3";
/** Music level between voice lines and while Rosa is talking (the voice stays about 18 dB on top). */
const OPEN = 0.5;
const DUCKED = 0.18;
/** Beats (30 fps) the music takes to dip before a line and to come back after it. */
const RAMP = 9;

/** Volume keyframes: dip under every voice line, fade in at the start and out at the end. */
function keyframes(totalBeats: number) {
  const input: number[] = [0, 30];
  const output: number[] = [0, OPEN];
  for (const line of LINES) {
    const start = line.at;
    const end = line.at + line.seconds * 30;
    input.push(start - RAMP, start, end, end + RAMP);
    output.push(OPEN, DUCKED, DUCKED, OPEN);
  }
  input.push(totalBeats - 60, totalBeats);
  output.push(OPEN, 0);
  // interpolate() needs strictly increasing input; merge any points that touch.
  const fi: number[] = [];
  const fo: number[] = [];
  input.forEach((x, i) => {
    if (fi.length && x <= fi[fi.length - 1]) {
      fo[fo.length - 1] = Math.min(fo[fo.length - 1], output[i]);
      return;
    }
    fi.push(x);
    fo.push(output[i]);
  });
  return { input: fi, output: fo };
}

/** The music bed under the whole video. */
export const BackgroundMusic = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { input, output } = keyframes(durationInFrames);
  return (
    <Audio
      name="Music: Carefree"
      src={staticFile(MUSIC)}
      volume={interpolate(frame, input, output, { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
    />
  );
};

/** CC BY 4.0 attribution, shown small at the bottom of the outro. */
export const MusicCredit = () => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 28,
      textAlign: "center",
      fontFamily: "Inter, sans-serif",
      fontSize: 20,
      color: "rgba(59, 36, 18, 0.7)",
    }}
  >
    Music: &ldquo;Carefree&rdquo; by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0
  </div>
);
