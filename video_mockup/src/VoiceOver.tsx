import { Audio } from "@remotion/media";
import { Sequence, staticFile } from "remotion";
import { beats } from "./time";

// Taglish narration, one clip per scene (Microsoft Edge neural voice fil-PH-BlessicaNeural, +8% rate).
// `at` is in 30 fps beats from the start of the video: each scene's start + 12 beats (0.4 s) of lead-in.
// Scene starts: Intro 0, Problem 210, Ask Pilo 387, Pabili 744, Owner 1191, Empower 1563, Outro 1785.
const LINES = [
  { at: 15, file: "01-intro.mp3", text: "Bukas po! Ito ang Hanapp. Alamin kung may stock, bago ka pumunta." },
  { at: 222, file: "02-problem.mp3", text: "Lalakad ka hanggang tindahan... tapos, Ubos na po. Sayang ang lakad." },
  { at: 399, file: "03-ask-pilo.mp3", text: "Sa Hanapp, tanungin mo muna si Pilo, ang AI assistant ng tindahan. English, Filipino, o Taglish, kahit may typo pa. Ang sagot, galing mismo sa live na stock." },
  { at: 756, file: "04-pabili.mp3", text: "Gusto mo nang bilhin? Sabihin lang, Pabili po! Itatabi agad ang items mo. Cash ang bayad pag-pickup, walang online payment. Hindi nakuha in 24 hours? Balik sa shelf." },
  { at: 1203, file: "05-owner.mp3", text: "Para sa store owner, live ang dashboard. Kusang lumalabas ang bagong orders, at pag Paid and picked up na, sale na agad. Nagpapaalala pa si Pilo kung kailan mauubos ang stock." },
  { at: 1575, file: "06-empower.mp3", text: "Maliit man ang tindahan, malaki ang pangarap. Para ito sa mga tindahang bumubuhay sa bawat barangay." },
  { at: 1797, file: "07-outro.mp3", text: "Hanapp. Magtanong, magpa-reserve, pick up and pay. Pabili po!" },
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
