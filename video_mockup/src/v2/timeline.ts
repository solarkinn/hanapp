// One clock for the whole film, in seconds. Voice, screens, captions and sounds all read from here,
// so moving a line means moving the moments next to it.
export const DURATION = 44.5;

/** Rosa's lines (en-PH-RosaNeural). `speech` is the spoken part, without the clip's silent tail. */
export const VOICE = [
  { at: 0.4, speech: 2.8, src: "voiceover-v2/01-hook.mp3", text: "You walk all the way to the store, and it's sold out." },
  { at: 3.9, speech: 3.9, src: "voiceover/01-intro.mp3", text: "Meet Hanapp. Know if it's in stock, before you go." },
  { at: 8.3, speech: 3.8, src: "voiceover-v2/03-find.mp3", text: "Find open stores near you, and see the real storefront before you leave." },
  { at: 12.7, speech: 6.2, src: "voiceover-v2/04-ask.mp3", text: "Ask Pilo in English, Filipino, or Taglish. Every answer comes from the store's live stock." },
  { at: 19.5, speech: 4.2, src: "voiceover-v2/05-order.mp3", text: "Order right in the chat, and your items are set aside for twenty-four hours." },
  { at: 24.3, speech: 3.1, src: "voiceover-v2/06-pay.mp3", text: "Pay ahead from your own wallet, or pay cash at pickup." },
  { at: 28.1, speech: 4.3, src: "voiceover-v2/07-confirm.mp3", text: "The owner sees it live, checks the money arrived, and confirms in one tap." },
  { at: 33.1, speech: 4.7, src: "voiceover-v2/08-owner.mp3", text: "Pilo tracks sales, warns before stock runs out, and writes the daily report." },
  { at: 38.6, speech: 4.7, src: "voiceover-v2/09-outro.mp3", text: "Ask. Reserve. Pay your way. Then go." },
];

/** When each chapter starts. */
export const S = { intro: 3.2, find: 7.9, ask: 12.55, order: 19.1, pay: 24.05, confirm: 27.75, owner: 32.95, outro: 38.1 };

/** Every tap in the story. */
export const TAP = { nearMe: 9.35, store: 10.7, askPilo: 12.4, confirmOrder: 21.75, payNow: 23.95, paid: 27.55, received: 32.0, pdf: 37.2 };

type Sfx = { at: number; src: "tap" | "pop" | "send" | "chime" | "notify" | "whoosh" | "thud"; volume?: number };
export const SFX: Sfx[] = [
  { at: 2.44, src: "thud", volume: 0.7 },
  { at: S.intro, src: "whoosh", volume: 0.35 },
  ...Object.values(TAP).map((at) => ({ at, src: "tap" as const, volume: 0.4 })),
  { at: 14.1, src: "send" }, { at: 14.9, src: "pop" },
  { at: 16.7, src: "send" }, { at: 17.4, src: "pop" },
  { at: 20.05, src: "send" }, { at: 20.5, src: "pop" },
  { at: 22.05, src: "chime", volume: 0.22 },
  { at: 25.45, src: "pop" },
  { at: S.confirm, src: "whoosh", volume: 0.28 },
  { at: 28.95, src: "notify", volume: 0.3 },
  { at: 32.3, src: "chime", volume: 0.32 },
  { at: S.owner, src: "whoosh", volume: 0.28 },
  { at: 36.6, src: "pop" },
  { at: S.outro, src: "whoosh", volume: 0.35 },
];
