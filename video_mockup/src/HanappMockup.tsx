import { linearTiming, springTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { AskPilo } from "./scenes/AskPilo";
import { Empower } from "./scenes/Empower";
import { Intro } from "./scenes/Intro";
import { Outro } from "./scenes/Outro";
import { Owner } from "./scenes/Owner";
import { Pabili } from "./scenes/Pabili";
import { Problem } from "./scenes/Problem";
import { beats } from "./time";
import { VoiceOver } from "./VoiceOver";
import { BackgroundMusic, MusicCredit } from "./BackgroundMusic";
import { Sequence } from "remotion";

/**
 * Hanapp mockup, 16:9 like a slide deck. Scenes: intro, the wasted-trip problem, asking Pilo,
 * ordering in the chat, the owner's live dashboard, the stores it's for, and the call to action.
 * Timed in 30 fps beats (see time.ts), rendered at 60 fps: 2313 beats of scenes minus 6 transitions x 18 beats
 * = 2205 beats = 73.5 s. Scene lengths fit the English voice-over (VoiceOver.tsx); change both together.
 */
export const HanappMockup = () => (
  <>
  <TransitionSeries>
    <TransitionSeries.Sequence name="Intro" durationInFrames={beats(189)}>
      <Intro name="Intro scene" style={{ backgroundColor: "#ffcf4a" }} />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: beats(18) })} />
    <TransitionSeries.Sequence name="Problem" durationInFrames={beats(222)}>
      <Problem name="Problem scene" style={{ backgroundColor: "#0b3b37" }} />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={springTiming({ config: { damping: 200 }, durationInFrames: beats(18) })} />
    <TransitionSeries.Sequence name="Ask Pilo" durationInFrames={beats(417)}>
      <AskPilo name="Ask Pilo scene" style={{ backgroundColor: "#f6f8f8" }} />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={springTiming({ config: { damping: 200 }, durationInFrames: beats(18) })} />
    <TransitionSeries.Sequence name="Pabili" durationInFrames={beats(513)}>
      <Pabili name="Pabili scene" style={{ backgroundColor: "#e6f2f1" }} />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={wipe({ direction: "from-left" })} timing={linearTiming({ durationInFrames: beats(18) })} />
    <TransitionSeries.Sequence name="Owner dashboard" durationInFrames={beats(447)}>
      <Owner
        name="Owner scene"
        style={{
          backgroundColor: "#0b3b37",
          backgroundImage:
            "repeating-linear-gradient(45deg, rgba(255,255,255,0.05) 0 16px, transparent 16px 32px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.05) 0 16px, transparent 16px 32px)",
        }}
      />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: beats(18) })} />
    <TransitionSeries.Sequence name="Empower" durationInFrames={beats(252)}>
      <Empower name="Empower scene" style={{ backgroundColor: "#111827" }} />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: beats(18) })} />
    <TransitionSeries.Sequence name="Outro" durationInFrames={beats(273)}>
      <Outro name="Outro scene" style={{ backgroundColor: "#ffcf4a" }} />
    </TransitionSeries.Sequence>
  </TransitionSeries>
  <VoiceOver />
  <BackgroundMusic />
  {/* Outro starts at beat 1932 (see VoiceOver.tsx). */}
  <Sequence name="Music credit" from={beats(1932)}>
    <MusicCredit />
  </Sequence>
  </>
);
