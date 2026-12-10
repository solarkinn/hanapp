import { Composition, Folder } from "remotion";
import { beats, FPS } from "./time";
import { HanappMockup } from "./HanappMockup";
import { AskPilo } from "./scenes/AskPilo";
import { Empower } from "./scenes/Empower";
import { Intro } from "./scenes/Intro";
import { Outro } from "./scenes/Outro";
import { Owner } from "./scenes/Owner";
import { Pabili } from "./scenes/Pabili";
import { Problem } from "./scenes/Problem";

export const RemotionRoot = () => (
  <>
    {/* 16:9 at 1920 x 1080, the same orientation as a PowerPoint slide */}
    <Composition id="HanappMockup" component={HanappMockup} width={1920} height={1080} fps={FPS} durationInFrames={beats(2205)} />
    <Folder name="Scenes">
      <Composition id="Intro" component={Intro} width={1920} height={1080} fps={FPS} durationInFrames={beats(189)} defaultProps={{ style: { backgroundColor: "#ffcf4a" } }} />
      <Composition id="Problem" component={Problem} width={1920} height={1080} fps={FPS} durationInFrames={beats(222)} defaultProps={{ style: { backgroundColor: "#0b3b37" } }} />
      <Composition id="AskPilo" component={AskPilo} width={1920} height={1080} fps={FPS} durationInFrames={beats(417)} defaultProps={{ style: { backgroundColor: "#f6f8f8" } }} />
      <Composition id="Pabili" component={Pabili} width={1920} height={1080} fps={FPS} durationInFrames={beats(513)} defaultProps={{ style: { backgroundColor: "#e6f2f1" } }} />
      <Composition id="Owner" component={Owner} width={1920} height={1080} fps={FPS} durationInFrames={beats(447)} defaultProps={{ style: { backgroundColor: "#0b3b37" } }} />
      <Composition id="Empower" component={Empower} width={1920} height={1080} fps={FPS} durationInFrames={beats(252)} defaultProps={{ style: { backgroundColor: "#111827" } }} />
      <Composition id="Outro" component={Outro} width={1920} height={1080} fps={FPS} durationInFrames={beats(273)} defaultProps={{ style: { backgroundColor: "#ffcf4a" } }} />
    </Folder>
  </>
);
