// The customer's phone: find a store, ask Pilo, order in the chat, pay, get the paid receipt.
import type React from "react";
import { Img, staticFile } from "remotion";
import { Pilo, PiloAvatar } from "../components/Decor";
import { C } from "../theme";
import { back, Btn, card, Dot, head, Icon, k, linear, num, Pill, Screen, SHADOW, Touch, useT } from "./kit";
import { TAP } from "./timeline";

export const STORE = "Aling Rosa's Grocery";
export const CODE = "HN-4K7P2Q";
export const REF = "9027 418 365";

export const TopBar = ({ icons }: { icons: React.ComponentProps<typeof Icon>["name"][] }) => (
  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 106, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "50px 14px 0 20px", background: "linear-gradient(rgba(246,248,248,1) 92%, rgba(246,248,248,0))", zIndex: 20 }}>
    <span style={{ display: "flex", alignItems: "center", gap: 7 }}>
      <Pilo size={32} head bob={false} />
      <span style={{ ...num, fontSize: 21, color: C.teal, letterSpacing: "-0.03em" }}>hanapp</span>
    </span>
    <span style={{ display: "flex", background: "white", borderRadius: 999, padding: "4px 6px", boxShadow: SHADOW }}>
      {icons.map((i) => <span key={i} style={{ width: 38, height: 36, display: "grid", placeItems: "center" }}><Icon name={i} size={18} color={C.teal} /></span>)}
    </span>
  </div>
);

const Splash = () => {
  const t = useT();
  return (
    <div style={{ position: "absolute", inset: 0, background: C.paper, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
      <div style={{ ...card, padding: "12px 22px", ...head, fontSize: 25, position: "relative", transform: `scale(${k(t, [4.9, 5.4], [0, 1], back)})`, transformOrigin: "50% 130%" }}>Magandang araw!<div style={{ position: "absolute", left: "50%", bottom: -7, width: 16, height: 16, background: "white", borderRadius: 3, transform: "translateX(-50%) rotate(45deg)" }} /></div>
      <div style={{ transform: `translateY(${k(t, [3.9, 4.6], [260, 0], back)}px)`, opacity: k(t, [3.9, 4.1], [0, 1]) }}><Pilo size={270} /></div>
      <div style={{ width: 150, height: 8, borderRadius: 8, background: C.tealSoft, overflow: "hidden" }}><div style={{ height: "100%", borderRadius: 8, background: C.teal, width: `${k(t, [4.4, 7.7], [4, 100], linear)}%` }} /></div>
    </div>
  );
};

const STORES = [
  { name: STORE, cat: "Grocery & Food", addr: "8 Mabini St., Manila", km: "0.3 km", photo: "photos/kiosk.jpg", focus: "50% 38%" },
  { name: "Nene's Bakery", cat: "Bakery", addr: "21 Rizal Ave., Manila", km: "0.6 km", photo: "photos/bakery.jpg", focus: "50% 60%" },
];

const Chip = ({ icon, children, on = 0 }: { icon: React.ComponentProps<typeof Icon>["name"]; children: React.ReactNode; on?: number }) => (
  <span style={{ height: 40, padding: "0 13px", whiteSpace: "nowrap", borderRadius: 999, display: "flex", alignItems: "center", gap: 6, fontSize: 14, fontWeight: 600, boxShadow: SHADOW, background: on ? C.teal : "white", color: on ? "white" : C.ink }}>
    <Icon name={icon} size={16} color={on ? "white" : C.teal} />{children}
  </span>
);

const Stores = () => {
  const t = useT();
  const near = t >= TAP.nearMe;
  return (
    <Screen at={7.85} from="bottom">
      <TopBar icons={["search", "receipt", "user"]} />
      <div style={{ position: "absolute", inset: "0 14px", top: 116, transform: `translateY(${k(t, [9.75, 10.4], [0, -96])}px)` }}>
        <div style={{ ...head, fontSize: 30 }}>Ano&apos;ng hanap mo?</div>
        <div style={{ ...card, borderRadius: 18, height: 46, marginTop: 10, padding: "0 16px", display: "flex", alignItems: "center", gap: 10, color: "#9ca3af", fontSize: 15 }}><Icon name="search" size={18} />Store name or category</div>
        <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
          <Chip icon="pin" on={near ? 1 : 0}>Near me</Chip>
          <Chip icon="clock" on={near ? 1 : 0}>Open now</Chip>
          <Chip icon="heart">Favorites</Chip>
        </div>
        {STORES.map((s, i) => {
          const p = near ? k(t, [TAP.nearMe + 0.1 + i * 0.1, TAP.nearMe + 0.7 + i * 0.1], [0, 1]) : 1;
          return (
            <div key={s.name} style={{ ...card, marginTop: 14, overflow: "hidden", transform: `translateY(${(1 - p) * 60}px)`, opacity: 0.2 + 0.8 * p }}>
              <Img src={staticFile(s.photo)} style={{ width: "100%", height: 196, objectFit: "cover", objectPosition: s.focus, display: "block" }} />
              <div style={{ padding: "12px 16px 14px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 600, fontSize: 16 }}>{s.name}{near && <span style={{ fontSize: 13, color: C.teal, fontWeight: 700 }}>{s.km}</span>}</div>
                <div style={{ fontSize: 13, color: "#57534e" }}>{s.addr}</div>
                <div style={{ display: "flex", gap: 6, marginTop: 8 }}><Pill><Dot />Open until 9:00 PM</Pill>{i === 0 && <Pill bg={C.well} fg="#44403c"><Icon name="wallet" size={13} />QR Ph</Pill>}</div>
              </div>
            </div>
          );
        })}
      </div>
      <Touch at={TAP.nearMe} x={70} y={246} />
      <Touch at={TAP.store} x={220} y={300} />
    </Screen>
  );
};

const Row = ({ name, price, few }: { name: string; price: string; few?: boolean }) => (
  <div style={{ ...card, borderRadius: 20, padding: "11px 14px", marginTop: 10, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
    <span><b style={{ fontWeight: 600 }}>{name}</b><br /><span style={{ ...num, fontSize: 15 }}>{price}</span></span>
    <Pill bg={few ? C.amberSoft : undefined} fg={few ? C.amber : undefined}>{few ? "Few left" : "In stock"}</Pill>
  </div>
);

const StorePage = () => {
  const t = useT();
  return (
    <Screen at={TAP.store + 0.1}>
      <div style={{ height: 300, overflow: "hidden" }}>
        <Img src={staticFile("photos/kiosk.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 40%", transform: `scale(${k(t, [10.8, 12.8], [1.22, 1.02])})` }} />
      </div>
      <div style={{ position: "absolute", top: 58, left: 14, width: 42, height: 42, borderRadius: 42, background: "white", display: "grid", placeItems: "center" }}><Icon name="back" size={18} /></div>
      <div style={{ position: "absolute", top: 58, right: 14, width: 42, height: 42, borderRadius: 42, background: "white", display: "grid", placeItems: "center" }}><Icon name="heart" size={20} color="#e8574a" fill="#e8574a" /></div>
      <div style={{ ...card, position: "absolute", top: 262, left: 14, right: 14, padding: 18 }}>
        <div style={{ ...num, fontSize: 25, letterSpacing: "-0.02em" }}>{STORE}</div>
        <div style={{ color: C.muted, fontSize: 13, marginTop: 2 }}>Grocery &amp; Food · 8 Mabini St., Manila</div>
        <div style={{ display: "flex", gap: 6, marginTop: 10 }}><Pill><Dot />Open until 9:00 PM</Pill><Pill bg={C.well} fg="#44403c"><Icon name="wallet" size={13} />Cash or QR Ph</Pill></div>
        <div style={{ position: "relative", height: 88, borderRadius: 18, overflow: "hidden", marginTop: 14, background: "#e4ece6" }}>
          <svg width="100%" height="88" viewBox="0 0 326 88" fill="none" stroke="white" strokeWidth={9}><path d="M-5 60 L340 26 M70 -5 L98 95 M210 -5 L236 95" /><path d="M20 100 L20 66 L216 46" stroke={C.teal} strokeWidth={5} strokeDasharray="400" strokeDashoffset={k(t, [11.0, 11.7], [400, 0])} /></svg>
          <div style={{ position: "absolute", left: 204, top: 12, transform: `scale(${k(t, [11.45, 11.8], [0, 1], back)})`, transformOrigin: "50% 100%" }}><Icon name="pin" size={32} color="white" fill={C.teal} /></div>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
          <Btn at={TAP.askPilo} style={{ flex: 1 }}><Icon name="chat" size={18} />Ask Pilo</Btn>
          <Btn style={{ flex: 1, background: "white", color: C.ink, boxShadow: SHADOW }}><Icon name="pin" size={18} color={C.teal} />Directions</Btn>
        </div>
      </div>
      <div style={{ position: "absolute", top: 584, left: 14, right: 14 }}>
        <div style={{ ...head, fontSize: 19 }}>What&apos;s in store</div>
        <Row name="Rice, Well-milled" price="₱50.00 / kg" />
        <Row name="Soy Sauce 1L" price="₱52.00 / bottle" few />
        <Row name="Brown Sugar" price="₱78.00 / kg" />
      </div>
      <Touch at={TAP.askPilo} x={104} y={524} />
    </Screen>
  );
};

/** A chat item whose space opens up smoothly, pushing older messages up. */
const Item = ({ at, until = 1e9, right, children }: { at: number; until?: number; right?: boolean; children: React.ReactNode }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  const p = k(t, [at, at + 0.4], [0, 1]);
  return (
    <div style={{ display: "grid", gridTemplateRows: `${p}fr`, flexShrink: 0 }}>
      <div style={{ minHeight: 0, opacity: k(t, [at, at + 0.2], [0, 1]), transform: `scale(${0.92 + 0.08 * p})`, transformOrigin: right ? "100% 100%" : "0 100%" }}>
        <div style={{ paddingTop: 12, display: "flex", gap: 8, alignItems: "flex-end", justifyContent: right ? "flex-end" : "flex-start" }}>
          {!right && <PiloAvatar />}
          {children}
        </div>
      </div>
    </div>
  );
};
const Mine = ({ at, children }: { at: number; children: React.ReactNode }) => (
  <Item at={at} right><div style={{ maxWidth: 270, background: C.teal, color: "white", borderRadius: "20px 20px 6px 20px", padding: "10px 15px", fontSize: 16 }}>{children}</div></Item>
);
const Typing = ({ at, until }: { at: number; until: number }) => {
  const t = useT();
  return (
    <Item at={at} until={until}>
      <div style={{ display: "flex", gap: 6, background: "white", borderRadius: 999, padding: "14px 16px", boxShadow: SHADOW }}>
        {[0, 1, 2].map((d) => <span key={d} style={{ width: 8, height: 8, borderRadius: 8, background: C.teal, opacity: 0.3 + 0.7 * Math.abs(Math.sin(t * 5 - d * 0.6)) }} />)}
      </div>
    </Item>
  );
};
const Bubble = ({ children }: { children: React.ReactNode }) => <div style={{ background: "white", borderRadius: "20px 20px 20px 6px", padding: "10px 14px", fontSize: 16, boxShadow: SHADOW, marginBottom: 8 }}>{children}</div>;
const Product = ({ name, price, unit, few, note }: { name: string; price: string; unit: string; few?: boolean; note: string }) => (
  <div style={{ ...card, borderRadius: 20, padding: 12 }}>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: C.paper, borderRadius: 15, padding: 11 }}>
      <span><b style={{ fontWeight: 600, fontSize: 15 }}>{name}</b><br /><span style={{ ...num, fontSize: 18 }}>{price}</span> <span style={{ fontSize: 12, color: C.muted }}>/ {unit}</span></span>
      <Pill bg={few ? C.amberSoft : undefined} fg={few ? C.amber : undefined}>{few ? "Few left" : "In stock"}</Pill>
    </div>
    <div style={{ fontSize: 12, color: C.muted, marginTop: 7, display: "flex", alignItems: "center", gap: 5 }}><Dot />{note}</div>
  </div>
);

const LINES = [
  { name: "Rice, Well-milled", unit: "₱50.00 / kg", n: 5, total: "₱250.00" },
  { name: "Soy Sauce 1L", unit: "₱52.00 / bottle", n: 2, total: "₱104.00" },
];
const Draft = () => {
  const t = useT();
  return (
    <div style={{ ...card, width: 306, padding: 16, boxSizing: "border-box" }}>
      <div style={{ ...head, fontSize: 17 }}>Your order from {STORE}</div>
      {LINES.map((l) => (
        <div key={l.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${C.line}` }}>
          <span><b style={{ fontWeight: 600 }}>{l.name}</b><br /><span style={{ fontSize: 12, color: C.muted }}>{l.unit}</span></span>
          <span style={{ display: "flex", gap: 14, alignItems: "center", background: C.well, borderRadius: 999, padding: "6px 14px", ...num, fontSize: 15 }}><span>−</span>{l.n}<span style={{ color: C.teal }}>+</span></span>
        </div>
      ))}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 10 }}><b style={{ fontWeight: 600 }}>Total</b><span style={{ ...num, fontSize: 25 }}>₱354.00</span></div>
      <div style={{ fontSize: 12, color: C.tealDark, margin: "2px 0 12px" }}>Pay with QR Ph after confirming, or in cash when you pick up.</div>
      <Btn at={TAP.confirmOrder}>{t >= TAP.confirmOrder ? "Reserving…" : "Confirm order · ₱354.00"}</Btn>
    </div>
  );
};

const Receipt = ({ width, status, children }: { width: number | string; status: React.ReactNode; children: React.ReactNode }) => (
  <div style={{ background: "white", width, boxSizing: "border-box", padding: "18px 18px 28px", borderRadius: "22px 22px 0 0", boxShadow: SHADOW, WebkitMask: "conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 16px 100%", mask: "conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 16px 100%" }}>
    <div style={{ ...head, fontSize: 18 }}>{STORE}</div>
    <div style={{ marginTop: 6 }}>{status}</div>
    <div style={{ textAlign: "center", marginTop: 12 }}><div style={{ fontSize: 12, color: C.muted }}>Order code</div><div style={{ ...num, fontSize: 32, letterSpacing: "0.05em", lineHeight: 1.1 }}>{CODE}</div><div style={{ fontSize: 12, color: C.muted }}>Tue, Dec 22, 10:05 AM</div></div>
    <div style={{ borderTop: "1.5px dashed #d6d3d1", borderBottom: "1.5px dashed #d6d3d1", margin: "12px 0", padding: "9px 0" }}>
      {LINES.map((l) => <div key={l.name} style={{ display: "flex", justifyContent: "space-between", padding: "3px 0" }}><span>{l.n} × {l.name}</span><b style={{ fontWeight: 600 }}>{l.total}</b></div>)}
    </div>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><b style={{ fontWeight: 600 }}>Total</b><span style={{ ...num, fontSize: 25 }}>₱354.00</span></div>
    {children}
  </div>
);

const MESSAGES = [
  { text: "Meron pa po bang bigas?", from: 12.95, send: 14.1 },
  { text: "how about soy sause 1L?", from: 15.6, send: 16.7 },
  { text: "Pabili ng 5 kilong bigas at 2 toyo", from: 18.95, send: 20.05 },
];
const Input = () => {
  const t = useT();
  const m = MESSAGES.find((x) => t >= x.from && t < x.send);
  const text = m ? m.text.slice(0, Math.floor(k(t, [m.from, m.send - 0.12], [0, m.text.length], linear))) : "";
  const last = MESSAGES.find((x) => Math.abs(t - x.send) < 0.25);
  return (
    <div style={{ position: "absolute", left: 14, right: 14, bottom: 24, height: 54, display: "flex", alignItems: "center", background: "white", borderRadius: 999, padding: "0 5px 0 18px", boxShadow: SHADOW, zIndex: 20 }}>
      <span style={{ flex: 1, fontSize: 16, whiteSpace: "nowrap", overflow: "hidden", display: "flex", alignItems: "center", color: text ? C.ink : "#a8a29e" }}>{text || (m ? "" : 'e.g. "May pako kayo?"')}{m && <span style={{ width: 2, height: 20, background: C.teal, marginLeft: 2 }} />}</span>
      <span style={{ width: 44, height: 44, borderRadius: 44, background: C.teal, opacity: m || last ? 1 : 0.4, display: "grid", placeItems: "center", transform: `scale(${last ? 0.86 : 1})` }}><Icon name="send" size={19} color="white" /></span>
    </div>
  );
};

const Chat = () => {
  const t = useT();
  return (
    <Screen at={TAP.askPilo + 0.12}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 120, background: C.paper, zIndex: 15, boxShadow: "0 1px 0 #eef1f0", padding: "58px 14px 0", boxSizing: "border-box", display: "flex", alignItems: "flex-start", gap: 12 }}>
        <span style={{ width: 44, height: 44, borderRadius: 44, background: "white", display: "grid", placeItems: "center", boxShadow: SHADOW }}><Icon name="back" size={18} /></span>
        <span style={{ flex: 1, textAlign: "center" }}><span style={{ ...head, fontSize: 18, display: "block" }}>{STORE}</span><Pill style={{ padding: "2px 9px" }}><Dot />Open until 9:00 PM</Pill></span>
        <span style={{ width: 44, height: 44, borderRadius: 44, background: "white", display: "grid", placeItems: "center", boxShadow: SHADOW }}><Icon name="phone" size={18} color={C.teal} /></span>
      </div>
      <div style={{ position: "absolute", top: 120, bottom: 92, left: 14, right: 14, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
        <div style={{ textAlign: "center", flexShrink: 0, paddingBottom: k(t, [14.0, 14.5], [130, 12]) }}>
          <div style={{ display: "flex", justifyContent: "center" }}><Pilo size={150} /></div>
          <div style={{ ...head, fontSize: 24, marginTop: 10 }}>Hi! I&apos;m Pilo.</div>
          <div style={{ color: "#57534e", fontSize: 15 }}>Ask me what&apos;s in stock. I read<br />the store&apos;s live inventory.</div>
        </div>
        <Mine at={14.1}>Meron pa po bang bigas?</Mine>
        <Typing at={14.25} until={14.9} />
        <Item at={14.9}><div style={{ width: 306 }}><Bubble>Meron pa po! Here&apos;s what&apos;s on the shelf:</Bubble><Product name="Rice, Well-milled" price="₱50.00" unit="kg" note="Live stock · updated 2 min ago" /></div></Item>
        <Mine at={16.7}>how about soy sause 1L?</Mine>
        <Typing at={16.85} until={17.4} />
        <Item at={17.4}><div style={{ width: 306 }}><Bubble>Yes! Soy Sauce 1L, but only a few left.</Bubble><Product name="Soy Sauce 1L" price="₱52.00" unit="bottle" few note="Live stock · updated 2 min ago" /></div></Item>
        <Mine at={20.05}>Pabili ng 5 kilong bigas at 2 toyo</Mine>
        <Item at={20.5} until={22.05}><Draft /></Item>
        <Item at={22.05}>
          <div style={{ width: 306 }}>
            <Bubble>Reserved na po! Show this code at the counter.</Bubble>
            <Receipt width="100%" status={<Pill bg={C.amberSoft} fg="#78350f">Reserved</Pill>}>
              <Btn at={TAP.payNow} style={{ marginTop: 12 }}><Icon name="wallet" size={18} />Pay now with QR Ph</Btn>
              <div style={{ textAlign: "center", fontSize: 12, color: C.muted, marginTop: 8 }}>Or pay in cash when you pick up.</div>
            </Receipt>
          </div>
        </Item>
      </div>
      <Input />
      <Touch at={TAP.confirmOrder} x={215} y={704} />
      <Touch at={TAP.payNow} x={215} y={668} />
    </Screen>
  );
};

/** An illustrative QR pattern. It holds no data and doesn't scan to anything. */
const QR = ({ size }: { size: number }) => {
  const n = 25;
  const finder = (x: number, y: number) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([a, b]) => x >= a - 1 && x < a + 8 && y >= b - 1 && y < b + 8);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges">
      {Array.from({ length: n * n }, (_, i) => [i % n, Math.floor(i / n)]).filter(([x, y]) => !finder(x, y) && (x * 7 + y * 13 + x * y * 5 + ((x ^ y) % 3) * 4) % 9 < 4).map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={C.ink} />)}
      {[[0, 0], [n - 7, 0], [0, n - 7]].map(([x, y]) => <g key={`${x}-${y}`}><rect x={x} y={y} width={7} height={7} fill={C.ink} /><rect x={x + 1} y={y + 1} width={5} height={5} fill="white" /><rect x={x + 2} y={y + 2} width={3} height={3} fill={C.teal} /></g>)}
    </svg>
  );
};

const PayRow = ({ label, value }: { label: string; value: string }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 0", borderTop: `1px solid ${C.line}` }}><span><span style={{ fontSize: 12, color: C.muted, display: "block" }}>{label}</span><b style={{ fontWeight: 600, fontSize: 15 }}>{value}</b></span><span style={{ color: C.teal, fontWeight: 700, fontSize: 13 }}>Copy</span></div>
);
const Pay = () => {
  const t = useT();
  const typed = REF.slice(0, Math.floor(k(t, [26.0, 26.9], [0, REF.length], linear)));
  return (
    <Screen at={TAP.payNow + 0.1} until={28.6} from="bottom">
      <div style={{ position: "absolute", top: 58, left: 18, display: "flex", alignItems: "center", gap: 6, fontWeight: 600 }}><Icon name="back" size={16} />My orders</div>
      <div style={{ ...card, position: "absolute", top: 98, left: 14, right: 14, padding: 18 }}>
        <div style={{ ...head, fontSize: 20 }}>Pay {STORE}</div>
        <div style={{ color: "#57534e", fontSize: 13, marginTop: 2 }}>Scan with your bank or wallet app and send the exact amount.</div>
        <div style={{ width: 194, height: 194, margin: "14px auto", borderRadius: 20, display: "grid", placeItems: "center", boxShadow: `0 0 0 ${k(t, [24.9, 25.3], [1, 4])}px ${C.teal}` }}><QR size={164} /></div>
        <PayRow label="Amount" value="₱354.00" />
        <PayRow label="Account name" value="ROSA M. SANTOS" />
        <div style={{ fontSize: 12, fontWeight: 600, color: "#44403c", marginTop: 8 }}>Reference number</div>
        <div style={{ height: 44, borderRadius: 14, boxShadow: `inset 0 0 0 ${t > 25.9 ? 2 : 1}px ${t > 25.9 ? C.teal : "#d6d3d1"}`, marginTop: 4, padding: "0 14px", display: "flex", alignItems: "center", fontSize: 17, fontWeight: 600, letterSpacing: "0.03em" }}>{typed}{t > 25.9 && t < 27.4 && <span style={{ width: 2, height: 20, background: C.teal, marginLeft: 2 }} />}</div>
        <Btn at={TAP.paid} style={{ marginTop: 12 }}>{t >= TAP.paid ? "Sending…" : "I've paid, notify the store"}</Btn>
        <div style={{ textAlign: "center", fontSize: 12, color: C.muted, marginTop: 9 }}>The money goes straight to the store, not to Hanapp.</div>
      </div>
      <Touch at={TAP.paid} x={205} y={553} />
    </Screen>
  );
};

const PaidOrder = () => {
  const t = useT();
  const paid = t >= 32.3;
  const p = k(t, [32.3, 32.8], [0, 1], back);
  return (
    <Screen at={27.8}>
      <TopBar icons={["search", "receipt", "user"]} />
      <div style={{ position: "absolute", top: 116, left: 14, right: 14 }}>
        <div style={{ fontWeight: 600, display: "flex", alignItems: "center", gap: 6, marginBottom: 12 }}><Icon name="back" size={16} />My orders</div>
        <Receipt width="100%" status={paid ? <Pill style={{ transform: `scale(${p})`, transformOrigin: "0 50%", background: C.teal, color: "white" }}><Icon name="check" size={13} width={3} />Paid, ready for pickup</Pill> : <Pill bg={C.amberSoft} fg="#78350f">Store is checking payment</Pill>}>
          <div style={{ marginTop: 14, borderRadius: 18, padding: 14, background: paid ? C.teal : C.tealSoft, color: paid ? "white" : "#134e4a", display: "flex", gap: 11, fontWeight: 600, fontSize: 15 }}>
            <Icon name={paid ? "check" : "store"} size={22} color={paid ? C.sun : C.teal} width={paid ? 3 : 2} />
            {paid ? "The store received your payment. Show this code at the counter to pick up." : "Payment sent. Wait for the store to confirm it before you go."}
          </div>
          <div style={{ textAlign: "center", fontSize: 12, color: C.muted, marginTop: 12 }}>For Ana Reyes · •••••••4567</div>
        </Receipt>
        {paid && <Btn style={{ marginTop: 16, background: "white", color: C.ink, boxShadow: SHADOW }}>Print or save as PDF</Btn>}
        {!paid && (
          <div style={{ ...card, marginTop: 14, padding: 16, display: "flex", gap: 11 }}>
            <Icon name="clock" size={22} color="#b45309" />
            <span><b style={{ fontWeight: 600 }}>{STORE} is checking your payment</b><br /><span style={{ color: "#57534e" }}>Reference {REF}. This updates on its own.</span></span>
          </div>
        )}
      </div>
    </Screen>
  );
};

export const CustomerApp = () => {
  const t = useT();
  return (
    <>
      {t < 8.6 && <Splash />}
      {t < 11.6 && <Stores />}
      {t < 13.3 && <StorePage />}
      {t < 24.9 && <Chat />}
      <Pay />
      <PaidOrder />
    </>
  );
};
