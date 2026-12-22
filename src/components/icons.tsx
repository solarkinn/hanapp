import type { SVGProps } from "react";

/** Line icons drawn on a 24px grid. Decorative: label the control that holds them. */
const PATHS = {
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M20 20l-4-4",
  pin: "M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z M12 7a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z",
  user: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M4 21c1-4 4-6 8-6s7 2 8 6",
  store: "M4 9h16v11H4z M3 9l2-5h14l2 5 M10 20v-5h4v5",
  chat: "M5 18l-1 3 4-1.5A9 9 0 1 0 5 18z",
  home: "M4 11 12 4l8 7v9H4z",
  box: "M4 7.5 12 4l8 3.5v9L12 20l-8-3.5z M4 7.5l8 3.5 8-3.5 M12 11v9",
  receipt: "M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6 M9 12h6",
  report: "M7 3h7l5 5v13H7z M14 3v5h5 M10 13h6 M10 17h4",
  back: "m15 5-7 7 7 7",
  send: "M12 19V5 M6 11l6-6 6 6",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z",
  hammer: "M14 4l6 6-3 3-6-6z M11 7 4 14l3 3 7-7",
  pencil: "M4 20l4-1L19 8l-3-3L5 16z",
  basket: "M4 9h16l-2 10H6z M8 9l4-5 4 5",
  pill: "M10.5 3.5a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7-7z M7 10l7 7",
  gadget: "M9 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M11 18h2",
  bag: "M5 8h14l-1 12H6z M9 8V6a3 3 0 0 1 6 0v2",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7v5l3 2",
  tag: "M3 12V4h8l10 10-8 8z M7.5 7.5h.01",
  bell: "M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z M10 20a2 2 0 0 0 4 0",
  upload: "M12 16V4 M7 9l5-5 5 5 M4 16v4h16v-4",
  language: "M4 5h9 M8.5 3v2 M6 5c0 4 3 7 6 8 M11 5c0 4-3 7-6 8 M13 21l4-9 4 9 M14.5 18h5",
  heart: "M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.2 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z",
  camera: "M4 8h3l2-3h6l2 3h3v11H4z M12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z",
  qr: "M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h2v2h-2z M18 18h2v2h-2z M18 14h2 M14 20h2",
  wallet: "M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z M4 7l11-3v3 M16 13.5h.01",
  check: "M5 12.5l4.5 4.5L19 7.5",
  bread: "M7 20V11a3.5 3.5 0 0 1 0-7h10a3.5 3.5 0 0 1 0 7v9z M11 9v4",
  paw: "M12 12c-3 0-5.5 3-5.5 5.5 0 3 3.5 1.5 5.5 1.5s5.5 1.5 5.5-1.5C17.5 15 15 12 12 12z M5.5 10v.01 M9.5 6v.01 M14.5 6v.01 M18.5 10v.01",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 20, ...props }: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      style={{ flexShrink: 0 }}
      {...props}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
