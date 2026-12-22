// The owner's phone: a payment to check, one tap to confirm, then sales, restocking and the report.
import { Pilo } from "../components/Decor";
import { C } from "../theme";
import { CODE, REF, STORE, TopBar } from "./CustomerApp";
import { back, Btn, card, head, Icon, type IconName, k, linear, num, peso, Pill, Screen, SHADOW, Touch, useT } from "./kit";
import { TAP } from "./timeline";

const ARRIVE = 28.95;

const TabBar = ({ active }: { active: string }) => (
  <div style={{ position: "absolute", left: 12, right: 12, bottom: 20, height: 62, borderRadius: 999, background: "rgba(255,255,255,.96)", boxShadow: "0 14px 34px -14px rgba(17,24,39,.4)", display: "flex", padding: 5, zIndex: 30 }}>
    {([["Dashboard", "home"], ["Products", "box"], ["Sales", "receipt"], ["Reports", "report"], ["Store", "store"]] as [string, IconName][]).map(([label, icon]) => (
      <span key={label} style={{ flex: 1, borderRadius: 999, background: label === active ? C.tealSoft : undefined, color: label === active ? C.teal : "#57534e", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, fontSize: 10.5, fontWeight: 600 }}><Icon name={icon} size={19} />{label}</span>
    ))}
  </div>
);

const Kpi = ({ label, value, note, warn }: { label: string; value: string; note: string; warn?: boolean }) => (
  <div style={{ ...card, borderRadius: 22, padding: "12px 15px", height: 90, boxSizing: "border-box" }}>
    <div style={{ fontSize: 12, color: C.muted }}>{label}</div>
    <div style={{ ...num, fontSize: 25, lineHeight: 1.15 }}>{value}</div>
    <div style={{ fontSize: 12, fontWeight: 600, color: warn ? C.amber : C.teal }}>{note}</div>
  </div>
);

const HOURS = [14, 30, 22, 48, 64, 40, 58, 86, 72, 100];

const Dashboard = () => {
  const t = useT();
  const arrived = t >= ARRIVE;
  const confirmed = t >= 32.15;
  const scroll = -300 * k(t, [29.0, 29.7], [0, 1]) + 300 * k(t, [32.9, 33.45], [0, 1]) - 690 * k(t, [34.2, 34.9], [0, 1]);
  const sales = 4508 + 354 * k(t, [33.45, 34.1], [0, 1]);
  const drop = k(t, [ARRIVE, ARRIVE + 0.5], [0, 1], back);
  const pulse = arrived && !confirmed ? 0.5 + 0.5 * Math.sin((t - ARRIVE) * 6) : 0;
  const done = t >= 33.1;
  const insight = !arrived ? "Rice is your top seller today, 18 kilos so far." : t < 33 ? "Ana Reyes says they paid. Check your wallet, then confirm the payment." : "Soy Sauce 1L runs out in about 2 days. Restock soon.";
  return (
    <>
      <TopBar icons={["search", "receipt", "store", "user"]} />
      <div style={{ position: "absolute", left: 14, right: 14, top: 0, transform: `translateY(${scroll}px)` }}>
        <div style={{ position: "absolute", top: 110, left: 0, right: 0, display: "flex", justifyContent: "space-between", alignItems: "center", color: C.muted, fontSize: 13 }}>Open until 9:00 PM<Pill bg="white" fg={C.ink} style={{ boxShadow: SHADOW }}><span style={{ width: 8, height: 8, borderRadius: 8, background: "#0d9488", opacity: 0.5 + 0.5 * Math.sin(t * 5) }} />Live</Pill></div>
        <div style={{ position: "absolute", top: 134, ...head, fontSize: 27, whiteSpace: "nowrap" }}>Magandang araw, <span style={{ color: C.teal }}>Rosa</span>!</div>
        <div style={{ position: "absolute", top: 184, left: 0, right: 0, height: 146 }}>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 92, borderRadius: 28, background: C.teal }} />
          <div style={{ position: "absolute", left: 10, bottom: 0 }}><Pilo size={110} /></div>
          <div style={{ ...card, borderRadius: 20, position: "absolute", left: 128, right: 12, top: 6, padding: "10px 15px", minHeight: 92, boxSizing: "border-box" }}><b style={{ color: C.teal }}>Pilo</b><br />{insight}</div>
        </div>
        <div style={{ position: "absolute", top: 346, left: 0, right: 0, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <Kpi label="Sales today" value={peso(Math.round(sales))} note="▲ 18% vs yesterday" />
          <Kpi label="Transactions" value={done ? "32" : "31"} note={done ? "103 items sold" : "96 items sold"} />
          <Kpi label="Waiting for pickup" value={arrived && !done ? "1" : "0"} note={arrived && !done ? "₱354.00" : "All caught up"} warn={arrived && !done} />
          <Kpi label="Restock soon" value="2" note="See forecast below" warn />
        </div>
        <div style={{ ...card, position: "absolute", top: 552, left: 0, right: 0, height: 262, padding: 18, boxSizing: "border-box" }}>
          <div style={{ ...head, fontSize: 19 }}>Orders to prepare {arrived && !done && <Pill bg={C.amberSoft} fg={C.amber} style={{ marginLeft: 6, verticalAlign: "middle" }}>1</Pill>}</div>
          {!arrived || done ? <div style={{ color: "#57534e", marginTop: 8 }}>No orders waiting. When a customer confirms a “pabili” in the chat, it shows up here on its own.</div> : (
            <div style={{ transform: `translateY(${(1 - drop) * -34}px) scale(${0.95 + 0.05 * drop})`, opacity: k(t, [ARRIVE, ARRIVE + 0.2], [0, 1]), marginTop: 9 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ display: "flex", gap: 7, alignItems: "center", fontWeight: 600, fontSize: 15 }}>{CODE}{confirmed ? <Pill style={{ background: C.teal, color: "white", transform: `scale(${k(t, [32.15, 32.5], [0.4, 1], back)})` }}><Icon name="check" size={12} width={3} />Paid</Pill> : <Pill bg={C.amberSoft} fg={C.amber}>Check payment</Pill>}</span><span style={{ ...num, fontSize: 18 }}>₱354.00</span></div>
              <div style={{ color: "#57534e", marginTop: 3 }}>Ana Reyes · <b style={{ color: C.teal, fontWeight: 600 }}>0917 123 4567</b></div>
              <div style={{ color: "#57534e", fontSize: 13 }}>5 × Rice, Well-milled, 2 × Soy Sauce 1L</div>
              <div style={{ background: confirmed ? C.tealSoft : "#fffbeb", color: confirmed ? "#134e4a" : "#78350f", borderRadius: 14, padding: "9px 12px", marginTop: 9, fontSize: 13, boxShadow: `0 0 0 ${pulse * 2.5}px ${C.sun}` }}>
                {confirmed ? <>Payment received. The customer&apos;s receipt now says <b>Paid</b>.</> : <>Look in your wallet app for <b>₱354.00</b> with reference <b>{REF}</b>.</>}
              </div>
              <Btn at={TAP.received} style={{ width: 172, height: 42, marginTop: 11 }}>{confirmed ? "Picked up" : "Payment received"}</Btn>
            </div>
          )}
        </div>
        <div style={{ ...card, position: "absolute", top: 830, left: 0, right: 0, height: 214, padding: 18, boxSizing: "border-box" }}>
          <div style={{ ...head, fontSize: 19 }}>Sales today by hour</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 7, height: 116, marginTop: 14, borderBottom: `1.5px solid ${C.line}` }}>
            {HOURS.map((h, i) => <div key={i} style={{ flex: 1, height: `${h * (t < 33.6 ? 1 : k(t, [34.4 + i * 0.04, 34.95 + i * 0.04], [0.04, 1]))}%`, borderRadius: "7px 7px 2px 2px", background: C.teal, opacity: i === HOURS.length - 1 ? 1 : 0.55 }} />)}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: C.muted, marginTop: 5 }}><span>8 AM</span><span>11 AM</span><span>2 PM</span><span>5 PM</span></div>
        </div>
        <div style={{ ...card, position: "absolute", top: 1060, left: 0, right: 0, padding: 18, boxSizing: "border-box", boxShadow: `0 0 0 ${3 * k(t, [35.0, 35.3], [0, 1])}px ${C.sun}, ${SHADOW}` }}>
          <div style={{ ...head, fontSize: 19 }}>Restock forecast</div>
          {[["Soy Sauce 1L", "6 bottles left · about 2 days at this week's pace"], ["Vinegar 1L", "4 bottles left · about 3 days at this week's pace"]].map(([name, note]) => (
            <div key={name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, padding: "10px 0 0" }}><span><b style={{ fontWeight: 600 }}>{name}</b><br /><span style={{ fontSize: 12, color: C.muted }}>{note}</span></span><Pill bg={C.amberSoft} fg={C.amber}>Few left</Pill></div>
          ))}
        </div>
        <div style={{ ...card, position: "absolute", top: 1246, left: 0, right: 0, padding: 18, boxSizing: "border-box" }}>
          <div style={{ ...head, fontSize: 19 }}>Top sellers today</div>
          {[["Rice, Well-milled", "23 sold · ₱1,150.00"], ["Soy Sauce 1L", "11 sold · ₱572.00"], ["Brown Sugar", "7 sold · ₱546.00"]].map(([name, note], i) => <div key={name} style={{ display: "flex", gap: 10, paddingTop: 8 }}><b style={{ color: C.teal }}>{i + 1}</b><span style={{ flex: 1 }}>{name}</span><span style={{ color: "#57534e" }}>{note}</span></div>)}
        </div>
      </div>
      <TabBar active="Dashboard" />
      <Touch at={TAP.received} x={118} y={464} />
    </>
  );
};

const SUMMARY = "Good day for the store. Sales rose 18%, led by rice. Soy Sauce 1L may run out in 2 days, so restock it first.";
const Reports = () => {
  const t = useT();
  return (
    <Screen at={35.95}>
      <TopBar icons={["search", "receipt", "store", "user"]} />
      <div style={{ position: "absolute", top: 118, left: 14, right: 14 }}>
        <div style={{ ...head, fontSize: 27 }}>Daily Sales Reports</div>
        <div style={{ ...card, padding: 18, marginTop: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: C.teal, letterSpacing: "0.04em" }}>LATEST REPORT</div>
          <div style={{ ...head, fontSize: 19 }}>{STORE}</div>
          <div style={{ display: "flex", gap: 10, marginTop: 12, minHeight: 104 }}>
            <Pilo size={50} head bob={false} />
            <div style={{ background: C.tealSoft, borderRadius: "6px 18px 18px 18px", padding: "10px 13px", flex: 1, fontSize: 15 }}>{SUMMARY.slice(0, Math.floor(k(t, [36.2, 37.3], [0, SUMMARY.length], linear)))}</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr 1fr", gap: 8, marginTop: 12, textAlign: "center" }}>
            {[["Sales", "₱4,862"], ["Transactions", "32"], ["Items", "103"]].map(([l, v]) => <div key={l} style={{ background: C.paper, borderRadius: 14, padding: "9px 4px" }}><div style={{ fontSize: 11, color: C.muted }}>{l}</div><div style={{ ...num, fontSize: 18 }}>{v}</div></div>)}
          </div>
          <Btn at={TAP.pdf} style={{ marginTop: 14 }}>Download PDF</Btn>
        </div>
        <div style={{ ...card, padding: 18, marginTop: 14 }}>
          <div style={{ ...head, fontSize: 19 }}>Past reports</div>
          {[["2026-12-21", "₱4,120.00 · 27 sales"], ["2026-12-20", "₱5,310.00 · 35 sales"]].map(([d, n]) => <div key={d} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 9 }}><span><b style={{ fontWeight: 600 }}>{d}</b><br /><span style={{ fontSize: 12, color: C.muted }}>{n}</span></span><span style={{ color: C.teal, fontWeight: 700, fontSize: 13 }}>PDF ↓</span></div>)}
        </div>
      </div>
      <TabBar active="Reports" />
      <Touch at={TAP.pdf} x={150} y={450} />
    </Screen>
  );
};

export const OwnerApp = () => (
  <>
    <Dashboard />
    <Reports />
  </>
);
