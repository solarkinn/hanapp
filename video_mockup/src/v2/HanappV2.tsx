// Hanapp product film, version 2: one order followed from "is it in stock?" to "paid", in one continuous shot.
// The same film lays itself out for 16:9 (submission, slides) and 9:16 (Reels, Stories).
import type React from "react";
import { AbsoluteFill, Img, staticFile, useVideoConfig } from "remotion";
import { Bunting, CardboardSign, Pilo } from "../components/Decor";
import { body, C, display, marker } from "../theme";
import { CustomerApp, REF } from "./CustomerApp";
import { back, Icon, k, num, out, usePortrait, useT } from "./kit";
import { OwnerApp } from "./OwnerApp";
import { Lift, type Move, Phone3D, type Pose, poseAt } from "./Phone3D";
import { Sound } from "./Sound";
import { S } from "./timeline";

/** Background color per chapter. Each new one opens as a circle from where the action is. */
const GROUNDS = [
  { at: S.intro, color: C.sun },
  { at: S.find, color: "#e9f3f1" },
  { at: S.ask, color: "#cfe8e4" },
  { at: S.order, color: "#ffe7a3" },
  { at: S.pay, color: C.teal },
  { at: S.confirm, color: C.deep },
  { at: S.owner, color: "#e9f3f1" },
  { at: S.outro, color: C.sun },
];
const Ground = () => {
  const t = useT();
  const portrait = usePortrait();
  return (
    <>
      {GROUNDS.map((g, i) => {
        const next = GROUNDS[i + 1];
        if (t < g.at || (next && t > next.at + 1)) return null;
        return <AbsoluteFill key={g.at} style={{ background: g.color, clipPath: `circle(${k(t, [g.at, g.at + 0.95], [0, 135])}% at ${portrait ? "50% 68%" : "72% 55%"})` }} />;
      })}
    </>
  );
};

const Hook = () => {
  const t = useT();
  const portrait = usePortrait();
  if (t > S.intro + 1) return null;
  const hit = 2.44;
  const shake = t > hit ? Math.sin((t - hit) * 70) * 14 * Math.exp(-(t - hit) * 9) : 0;
  const size = portrait ? 104 : 118;
  return (
    <AbsoluteFill style={{ background: C.deep, overflow: "hidden" }}>
      <Img src={staticFile("photos/store-cat.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "53% 40%", transformOrigin: portrait ? "50% 40%" : "50% 30%", transform: `translate(${(portrait ? 0 : 330) + shake}px, ${(portrait ? 170 : 0) + shake * 0.6}px) scale(${(portrait ? 1.22 : 1.36) + k(t, [0, 3.6], [0, 0.1], (n) => n)})` }} />
      <AbsoluteFill style={{ background: portrait ? "linear-gradient(rgba(6,35,32,.88), rgba(6,35,32,.1) 45%, rgba(6,35,32,.35))" : "linear-gradient(90deg, rgba(6,35,32,.9), rgba(6,35,32,.45) 45%, rgba(6,35,32,.05) 70%)" }} />
      <div style={{ position: "absolute", left: portrait ? 80 : 120, top: portrait ? 200 : 330, fontFamily: display, fontWeight: 900, fontSize: size, lineHeight: 1.02, letterSpacing: "-0.03em", color: "white" }}>
        {["You walk all", "the way there…"].map((line, i) => <Reveal key={line} at={0.35 + i * 0.35}>{line}</Reveal>)}
      </div>
      {t > hit - 0.14 && (
        <div style={{ position: "absolute", left: portrait ? 130 : 1060, top: portrait ? 1330 : 700, transform: `scale(${k(t, [hit - 0.14, hit], [2.4, 1], (n) => n * n)})`, opacity: k(t, [hit - 0.14, hit - 0.05], [0, 1]) }}>
          <CardboardSign tilt={-6} size={portrait ? 150 : 140}>Sold out!</CardboardSign>
        </div>
      )}
    </AbsoluteFill>
  );
};

/** A line that rises out from behind an invisible edge. */
const Reveal = ({ at, children }: { at: number; children: React.ReactNode }) => {
  const t = useT();
  return (
    <div style={{ overflow: "hidden", padding: "0.06em 0.06em 0.12em", margin: "-0.06em -0.06em -0.12em" }}>
      <div style={{ transform: `translateY(${k(t, [at, at + 0.7], [120, 0])}%)`, whiteSpace: "nowrap" }}>{children}</div>
    </div>
  );
};

type Caption = { at: number; to: number; lines: string[]; chips: { at: number; text: string }[]; dark?: boolean; size?: [number, number] };
const CAPTIONS: Caption[] = [
  { at: S.find + 0.3, to: S.ask, lines: ["See who's open", "near you."], chips: [{ at: 9.45, text: "Near me" }, { at: 10.6, text: "Real store photos" }, { at: 11.5, text: "Directions" }] },
  { at: S.ask + 0.25, to: S.order, lines: ["Ask Pilo", "what's in stock."], chips: [{ at: 13.6, text: "English" }, { at: 14.26, text: "Filipino" }, { at: 15.24, text: "Taglish" }, { at: 17.8, text: "Live stock, even with typos" }] },
  { at: S.order + 0.35, to: S.pay, lines: ["Order right", "in the chat."], chips: [{ at: 21.6, text: "Items set aside" }, { at: 22.55, text: "Held for 24 hours" }] },
  { at: S.pay + 0.25, to: S.confirm, lines: ["Pay ahead,", "or cash at pickup."], chips: [{ at: 25.3, text: "Use your own wallet" }, { at: 26.2, text: "Straight to the store" }], dark: true, size: [98, 104] },
  { at: S.confirm + 0.3, to: S.owner, lines: ["One tap.", "Both phones", "know it's paid."], chips: [{ at: 29.6, text: "Owner checks first" }, { at: 32.1, text: "Receipt updates itself" }], dark: true, size: [94, 104] },
  { at: S.owner + 0.3, to: S.outro, lines: ["Know your sales.", "Restock in time."], chips: [{ at: 33.75, text: "Live dashboard" }, { at: 34.6, text: "Restock warnings" }, { at: 36.6, text: "AI daily report" }, { at: 37.0, text: "Excel import" }] },
];
const CaptionBlock = ({ c }: { c: Caption }) => {
  const t = useT();
  const portrait = usePortrait();
  if (t < c.at || t > c.to + 0.3) return null;
  const leave = k(t, [c.to - 0.1, c.to + 0.22], [0, 1], (n) => n * n);
  const size = c.size ? c.size[portrait ? 1 : 0] : portrait ? 116 : 110;
  return (
    <div style={{ position: "absolute", left: portrait ? 70 : 110, width: portrait ? 940 : 900, ...(portrait ? { top: 200 } : { top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center" }), opacity: 1 - leave, transform: `translateY(${-40 * leave}px)`, color: c.dark ? "white" : C.ink }}>
      <div style={{ fontFamily: display, fontWeight: 900, fontSize: size, lineHeight: 1, letterSpacing: "-0.035em" }}>
        {c.lines.map((l, i) => <Reveal key={l} at={c.at + i * 0.12}>{l}</Reveal>)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: portrait ? 30 : 38, maxWidth: portrait ? 940 : c.at > S.confirm && c.at < S.owner ? 600 : 860 }}>
        {c.chips.map((chip) => (
          <span key={chip.text} style={{ display: "flex", alignItems: "center", gap: 12, height: 66, padding: "0 28px 0 20px", borderRadius: 66, fontFamily: body, fontWeight: 600, fontSize: 32, whiteSpace: "nowrap", background: c.dark ? "rgba(255,255,255,.14)" : "white", opacity: k(t, [chip.at, chip.at + 0.2], [0, 1]), transform: `translateY(${k(t, [chip.at, chip.at + 0.45], [26, 0], back)}px)` }}>
            <span style={{ width: 34, height: 34, borderRadius: 34, background: c.dark ? C.sun : C.teal, display: "grid", placeItems: "center" }}><Icon name="check" size={21} color={c.dark ? C.cardboardInk : "white"} width={3.4} /></span>
            {chip.text}
          </span>
        ))}
      </div>
    </div>
  );
};

const Intro = () => {
  const t = useT();
  const portrait = usePortrait();
  const { width } = useVideoConfig();
  if (t < S.intro || t > S.find + 0.6) return null;
  const leave = k(t, [S.find - 0.15, S.find + 0.3], [0, 1], (n) => n * n);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - leave }}>
      <Bunting flags={portrait ? 17 : 30} width={width} delay={S.intro * 30 + 6} />
      <div style={{ position: "absolute", left: portrait ? 0 : 120, right: portrait ? 0 : undefined, top: portrait ? 210 : 360, textAlign: portrait ? "center" : "left" }}>
        <div style={{ fontFamily: display, fontWeight: 900, fontSize: portrait ? 250 : 260, lineHeight: 0.95, letterSpacing: "-0.05em", color: C.teal }}><Reveal at={4.05}>hanapp&nbsp;</Reveal></div>
        <div style={{ fontFamily: body, fontWeight: 600, fontSize: portrait ? 50 : 54, lineHeight: 1.2, color: C.cardboardInk, marginTop: 22 }}><Reveal at={5.3}>Know if it&apos;s in stock</Reveal><Reveal at={6.3}>before you go.</Reveal></div>
      </div>
    </div>
  );
};

const Outro = () => {
  const t = useT();
  const portrait = usePortrait();
  const { width } = useVideoConfig();
  if (t < S.outro) return null;
  const words = [{ at: 38.62, text: "Ask." }, { at: 39.77, text: "Reserve." }, { at: 41.02, text: "Pay your way." }, { at: 42.48, text: "Then go." }];
  return (
    <AbsoluteFill>
      <Bunting flags={portrait ? 17 : 30} width={width} delay={S.outro * 30 + 4} />
      <div style={{ position: "absolute", left: portrait ? 80 : 120, top: portrait ? 190 : 170 }}>
        <div style={{ fontFamily: display, fontWeight: 900, fontSize: portrait ? 112 : 104, lineHeight: 1, letterSpacing: "-0.05em", color: C.teal }}><Reveal at={S.outro + 0.1}>hanapp&nbsp;</Reveal></div>
        <div style={{ fontFamily: display, fontWeight: 900, fontSize: portrait ? 124 : 128, lineHeight: 1.03, letterSpacing: "-0.035em", color: C.ink, marginTop: 20 }}>
          {words.map((w) => <Reveal key={w.text} at={w.at}>{w.text}</Reveal>)}
        </div>
        <div style={{ fontFamily: marker, fontSize: portrait ? 62 : 60, color: C.cardboardInk, marginTop: 26, rotate: "-2deg", opacity: k(t, [43.0, 43.3], [0, 1]) }}>Pabili po!</div>
      </div>
      <div style={{ position: "absolute", left: portrait ? 60 : 1010, bottom: portrait ? 170 : 90, transform: `translateY(${k(t, [S.outro + 0.1, S.outro + 1], [900, 0], out)}px)`, zIndex: 5 }}><Pilo size={portrait ? 400 : 360} /></div>
      <div style={{ position: "absolute", left: portrait ? 60 : 120, right: portrait ? 60 : 860, bottom: portrait ? 44 : 30, fontFamily: body, fontSize: portrait ? 19 : 17, lineHeight: 1.35, color: "rgba(59,36,18,.8)", textAlign: portrait ? "center" : "left", opacity: k(t, [S.outro + 0.6, S.outro + 1], [0, 1]) }}>
        Photos: Aerous, PaulGorduiz106 and Zirconaut via Wikimedia Commons (CC BY-SA 4.0, cropped). Stores shown are not affiliated with Hanapp. Music: “Carefree” by Kevin MacLeod, incompetech.com (CC BY 4.0).
      </div>
    </AbsoluteFill>
  );
};

type Path = { start: Pose; moves: Move[] };
const PATHS: Record<"wide" | "tall", { customer: Path; owner: Path }> = {
  wide: {
    customer: {
      start: { x: 1380, y: 1750, s: 1.05, rx: 24, ry: -48, rz: 14 },
      moves: [
        { at: S.intro - 0.25, d: 1.05, to: { x: 1400, y: 560, s: 1.06, rx: 8, ry: -22, rz: 5 } },
        { at: S.find - 0.1, d: 1.2, to: { x: 1400, y: 545, s: 1.12, rx: 3, ry: -13, rz: 1 } },
        { at: 10.7, d: 1.3, to: { s: 1.2, y: 580, ry: 9, rz: -1 } },
        { at: S.ask, d: 1.3, to: { s: 1.13, y: 542, ry: -12, rz: 1 } },
        { at: S.order, d: 1.4, to: { s: 1.15, y: 540, ry: 11, rz: -1 } },
        { at: S.pay, d: 1.2, to: { x: 1330, y: 660, s: 1.42, rx: 2, ry: -9, rz: 1 } },
        { at: S.confirm - 0.05, d: 1.2, to: { x: 985, y: 550, s: 1.02, rx: 3, ry: 15, rz: -1 } },
        { at: S.owner - 0.1, d: 1.1, to: { x: 700, y: 1700, ry: 40, rz: -12 } },
        { at: S.outro - 0.2, d: 0.01, to: { x: 1560, y: 1800, s: 1, ry: -40, rz: 16 } },
        { at: S.outro - 0.05, d: 1.05, to: { x: 1570, y: 565, s: 1.02, rx: 5, ry: -20, rz: 6 } },
      ],
    },
    owner: {
      start: { x: 2300, y: 620, s: 1.02, rx: 4, ry: -60, rz: 6 },
      moves: [
        { at: S.confirm, d: 1.2, to: { x: 1530, y: 550, ry: -15, rz: 1 } },
        { at: S.owner - 0.1, d: 1.2, to: { x: 1390, y: 545, s: 1.13, rx: 3, ry: 11, rz: -1 } },
        { at: 35.9, d: 1.2, to: { x: 1330, ry: -11, rz: 1 } },
        { at: S.outro - 0.05, d: 0.9, to: { x: 2400, ry: -60, rz: 12 } },
      ],
    },
  },
  tall: {
    customer: {
      start: { x: 540, y: 2700, s: 1.2, rx: 24, ry: -40, rz: 12 },
      moves: [
        { at: S.intro - 0.25, d: 1.05, to: { y: 1330, s: 1.28, rx: 8, ry: -20, rz: 5 } },
        { at: S.find - 0.1, d: 1.2, to: { y: 1255, s: 1.38, rx: 3, ry: -11, rz: 1 } },
        { at: 10.7, d: 1.3, to: { ry: 8, rz: -1, s: 1.42 } },
        { at: S.ask, d: 1.3, to: { ry: -10, rz: 1, s: 1.38 } },
        { at: S.order, d: 1.4, to: { ry: 9, rz: -1 } },
        { at: S.pay, d: 1.2, to: { x: 500, y: 1330, s: 1.52, ry: -8, rz: 1 } },
        { at: S.confirm - 0.05, d: 1.2, to: { x: 286, y: 1290, s: 1.08, ry: 12, rz: -1 } },
        { at: S.owner - 0.1, d: 1.1, to: { x: -500, ry: 50, rz: -10 } },
        { at: S.outro - 0.2, d: 0.01, to: { x: 760, y: 2700, s: 1.06, ry: -36, rz: 14 } },
        { at: S.outro - 0.05, d: 1.05, to: { x: 780, y: 1345, s: 0.96, rx: 5, ry: -16, rz: 6 } },
      ],
    },
    owner: {
      start: { x: 1600, y: 1290, s: 1.08, rx: 3, ry: -60, rz: 6 },
      moves: [
        { at: S.confirm, d: 1.2, to: { x: 794, ry: -12, rz: 1 } },
        { at: S.owner - 0.1, d: 1.2, to: { x: 540, y: 1255, s: 1.38, ry: 9, rz: -1 } },
        { at: 35.9, d: 1.2, to: { x: 500, ry: -9, rz: 1 } },
        { at: S.outro - 0.05, d: 0.9, to: { x: 1700, ry: -60, rz: 12 } },
      ],
    },
  },
};

const Phones = () => {
  const t = useT();
  const path = PATHS[usePortrait() ? "tall" : "wide"];
  return (
    <AbsoluteFill style={{ perspective: 2600 }}>
      {t > S.confirm - 0.1 && t < S.outro + 1 && (
        <Phone3D
          phase={2} time="10:06" pose={poseAt(t, path.owner.start, path.owner.moves)}
          lift={
            <Lift at={36.6} until={S.outro - 0.1} x={296} y={430} width={196} tilt={5}>
              <div style={{ fontSize: 12, fontWeight: 700, color: C.red }}>PDF</div>
              <div style={{ fontFamily: display, fontWeight: 800, fontSize: 18, lineHeight: 1.1 }}>Daily report</div>
              {[100, 86, 94].map((w) => <div key={w} style={{ height: 7, width: `${w}%`, borderRadius: 7, background: C.line, marginTop: 8 }} />)}
              <div style={{ display: "flex", alignItems: "flex-end", gap: 5, height: 46, marginTop: 10 }}>{[40, 62, 50, 80, 100].map((h) => <div key={h} style={{ flex: 1, height: `${h}%`, background: C.teal, borderRadius: 4 }} />)}</div>
            </Lift>
          }
        >
          <OwnerApp />
        </Phone3D>
      )}
      {t > S.intro - 0.3 && (
        <Phone3D
          time="10:05" pose={poseAt(t, path.customer.start, path.customer.moves)}
          lift={
            <>
              <Lift at={22.5} until={S.pay - 0.1} x={270} y={120} width={206} tilt={4}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}><Icon name="clock" size={30} color={C.teal} /><span><span style={{ fontSize: 12, color: C.muted, display: "block" }}>Set aside for you</span><span style={{ ...num, fontSize: 25, lineHeight: 1 }}>24 hours</span></span></div>
              </Lift>
              <Lift at={25.45} until={S.confirm - 0.25} x={286} y={236} width={212} tilt={4}>
                <div style={{ fontSize: 12, color: C.muted, fontWeight: 600 }}>Your wallet app</div>
                <div style={{ ...num, fontSize: 28, lineHeight: 1.15 }}>₱354.00</div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, color: C.teal, fontWeight: 700, fontSize: 14 }}><Icon name="check" size={16} width={3} />Sent</div>
                <div style={{ fontSize: 12, color: C.muted, marginTop: 6 }}>Ref. <b style={{ color: C.ink }}>{REF}</b></div>
              </Lift>
            </>
          }
        >
          <CustomerApp />
        </Phone3D>
      )}
    </AbsoluteFill>
  );
};

export const HanappV2 = () => (
  <AbsoluteFill style={{ background: C.deep, overflow: "hidden" }}>
    <Hook />
    <Ground />
    <Intro />
    {CAPTIONS.map((c) => <CaptionBlock key={c.at} c={c} />)}
    <Phones />
    <Outro />
    <Sound />
  </AbsoluteFill>
);
