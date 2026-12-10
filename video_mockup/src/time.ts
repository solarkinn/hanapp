// Every scene is timed in 30 fps "beats" (frame 30 = 1 s). These wrappers let the video render
// at any fps (60 for smooth motion) without retiming: the frame they return is the position on
// that 30 fps timeline, fractional between beats, so animations are drawn twice as often at 60 fps.
import { useCurrentFrame as useRealFrame, useVideoConfig as useRealConfig } from "remotion";

/** The fps every scene's numbers were written for. */
export const BASE_FPS = 30;
/** The fps the video renders at. */
export const FPS = 60;
/** Convert a 30 fps beat count (durations, offsets) to real frames at FPS. */
export const beats = (n: number) => Math.round((n * FPS) / BASE_FPS);

/** Current position on the 30 fps timeline (fractional at higher fps). */
export const useCurrentFrame = () => {
  const frame = useRealFrame();
  const { fps } = useRealConfig();
  return (frame * BASE_FPS) / fps;
};

/** Video config expressed on the 30 fps timeline, so `0.5 * fps` and `durationInFrames` keep meaning the same thing. */
export const useVideoConfig = () => {
  const config = useRealConfig();
  return { ...config, fps: BASE_FPS, durationInFrames: (config.durationInFrames * BASE_FPS) / config.fps };
};
