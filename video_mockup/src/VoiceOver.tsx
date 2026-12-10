import { Audio } from "@remotion/media";
import { Sequence, staticFile } from "remotion";
import { beats } from "./time";

// English narration, one clip per scene (Microsoft Edge neural voice en-PH-RosaNeural, +10% rate).
// `at` is in 30 fps beats from the start of the video: each scene's start + 12 beats (0.4 s) of lead-in.
// Scene starts: Intro 0, Problem 171, Ask Pilo 375, Pabili 774, Owner 1269, Empower 1698, Outro 1932.
/** Each clip's length in seconds is measured from the file; BackgroundMusic dips under it. */
export const LINES = [
  { at: 15, file: "01-intro.mp3", seconds: 4.608, text: "Meet Hanapp. Know if it's in stock, before you go." },
  { at: 183, file: "02-problem.mp3", seconds: 5.808, text: "You walk all the way to the store... only to find it's sold out. A wasted trip." },
  { at: 387, file: "03-ask-pilo.mp3", seconds: 12.336, text: "With Hanapp, ask Pilo first, the store's AI assistant. Type in English, Filipino, or Taglish, even with typos. Every answer comes straight from the store's live stock." },
  { at: 786, file: "04-pabili.mp3", seconds: 15.552, text: "Ready to buy? Just order in the chat, and your items are set aside instantly. Pay in cash when you pick up. No online payment needed. Not claimed within twenty-four hours? It goes back on the shelf." },
  { at: 1281, file: "05-owner.mp3", seconds: 13.32, text: "For store owners, the dashboard updates live. New chat orders appear on their own, and once an order is paid and picked up, it's recorded as a sale. Pilo even warns you before stock runs out." },
  { at: 1710, file: "06-empower.mp3", seconds: 6.888, text: "Small stores, big dreams. Hanapp is built for the stores that keep every barangay running." },
  { at: 1944, file: "07-outro.mp3", seconds: 7.656, text: "Hanapp. Ask, reserve, then pick up and pay. Know if it's in stock, before you go." },
];

/** The narration track laid over the whole video. */
export const VoiceOver = () => (
  <>
    {LINES.map((line) => (
      <Sequence key={line.file} name={`Voice: ${line.file.replace(".mp3", "")}`} from={beats(line.at)} layout="none">
        <Audio src={staticFile(`voiceover/${line.file}`)} />
      </Sequence>
    ))}
  </>
);
