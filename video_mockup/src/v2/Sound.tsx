import { Audio } from "@remotion/media";
import { Sequence, staticFile, useVideoConfig } from "remotion";
import { DURATION, SFX, VOICE } from "./timeline";
import { k, linear } from "./kit";

const OPEN = 0.42;
const DUCKED = 0.13;

/** Music level at `t`: dips under every voice line, fades at both ends. */
const musicLevel = (t: number) => {
  const duck = Math.max(...VOICE.map((v) => Math.min(k(t, [v.at - 0.3, v.at], [0, 1], linear), k(t, [v.at + v.speech, v.at + v.speech + 0.4], [1, 0], linear))));
  return (OPEN - (OPEN - DUCKED) * duck) * k(t, [0, 0.6], [0, 1], linear) * k(t, [DURATION - 1.4, DURATION], [1, 0], linear);
};

/** Voice, interface sounds and the music bed ("Carefree" by Kevin MacLeod, CC BY 4.0, credited in the outro). */
export const Sound = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      {VOICE.map((v) => (
        <Sequence key={v.src} name={`Voice: ${v.text}`} from={Math.round(v.at * fps)} layout="none">
          <Audio src={staticFile(v.src)} />
        </Sequence>
      ))}
      {SFX.map((s) => (
        <Sequence key={`${s.src}-${s.at}`} name={`Sound: ${s.src}`} from={Math.round(s.at * fps)} durationInFrames={fps} layout="none">
          <Audio src={staticFile(`sfx/${s.src}.wav`)} volume={s.volume ?? 0.2} />
        </Sequence>
      ))}
      <Audio name="Music: Carefree" src={staticFile("music/carefree.mp3")} volume={(f) => musicLevel(f / fps)} />
    </>
  );
};
