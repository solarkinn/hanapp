// The order draft card and the paper-style receipt, as they look in the app.
import { interpolate } from "remotion";
import { useCurrentFrame } from "../time";
import { C, clampOut, display } from "../theme";

const Stepper = ({ n }: { n: number }) => (
  <div style={{ display: "flex", alignItems: "center", background: C.well, borderRadius: 999 }}>
    <span style={{ width: 32, textAlign: "center", fontSize: 18 }}>−</span>
    <span style={{ width: 22, textAlign: "center", fontFamily: display, fontWeight: 900 }}>{n}</span>
    <span style={{ width: 32, textAlign: "center", fontSize: 18, color: C.teal }}>+</span>
  </div>
);

const Field = ({ label, value }: { label: string; value: string }) => (
  <div style={{ flex: 1, minWidth: 0 }}>
    <div style={{ fontSize: 11, fontWeight: 600, color: "#44403c" }}>{label}</div>
    <div style={{ marginTop: 3, height: 34, borderRadius: 12, boxShadow: `inset 0 0 0 1px ${C.line}`, display: "flex", alignItems: "center", padding: "0 10px", fontSize: 13, whiteSpace: "nowrap", overflow: "hidden" }}>
      {value}
    </div>
  </div>
);

/** Pilo's draft. `pressAt` shows the confirm button pressing and switching to "Reserving…". */
export const DraftCard = ({ pressAt }: { pressAt: number }) => {
  const frame = useCurrentFrame();
  const press = interpolate(frame, [pressAt - 4, pressAt, pressAt + 6], [1, 0.95, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ background: "white", borderRadius: 22, padding: 14, width: 290, boxSizing: "border-box", boxShadow: "0 18px 40px -24px rgba(17,24,39,.28)" }}>
      <div style={{ fontFamily: display, fontWeight: 800, fontSize: 16 }}>Your order from Aling Rosa&apos;s Grocery</div>
      {[
        { name: "Rice, Well-milled", price: "₱50.00 / kg", n: 5 },
        { name: "Soy Sauce 1L", price: "₱52.00 / bottle", n: 2 },
      ].map((i) => (
        <div key={i.name} style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 0", borderBottom: `1px solid ${C.line}` }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{i.name}</div>
            <div style={{ fontSize: 11, color: C.muted }}>{i.price}</div>
          </div>
          <Stepper n={i.n} />
        </div>
      ))}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderTop: "1px dashed #d6d3d1", marginTop: 8, paddingTop: 8 }}>
        <span style={{ fontWeight: 600, fontSize: 14 }}>Total</span>
        <span style={{ fontFamily: display, fontWeight: 900, fontSize: 22 }}>₱354.00</span>
      </div>
      <div style={{ fontSize: 11, color: C.tealDark, marginTop: 2 }}>Pay in cash at the store when you pick up.</div>
      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <Field label="Your name" value="Ana Reyes" />
        <Field label="Mobile number" value="0917 123 4567" />
      </div>
      <div
        style={{
          marginTop: 10,
          height: 44,
          borderRadius: 999,
          background: C.teal,
          color: "white",
          fontWeight: 700,
          fontSize: 14,
          display: "grid",
          placeItems: "center",
          scale: String(press),
          opacity: frame >= pressAt ? 0.75 : 1,
        }}
      >
        {frame >= pressAt ? "Reserving…" : "Confirm order · ₱354.00"}
      </div>
    </div>
  );
};

/** The resibo the customer gets after confirming. Payment is always onsite. */
export const ReceiptCard = () => (
  <div
    style={{
      background: "white",
      width: 290,
      boxSizing: "border-box",
      padding: "16px 16px 26px",
      borderRadius: "20px 20px 0 0",
      boxShadow: "0 18px 40px -24px rgba(17,24,39,.28)",
      WebkitMask: "conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 14px 100%",
      mask: "conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 14px 100%",
    }}
  >
    <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
      <div style={{ fontFamily: display, fontWeight: 800, fontSize: 15, lineHeight: 1.15 }}>Aling Rosa&apos;s Grocery</div>
      <span style={{ background: C.amberSoft, color: "#78350f", borderRadius: 999, padding: "3px 8px", fontSize: 10, fontWeight: 700, whiteSpace: "nowrap", height: "fit-content" }}>
        Reserved
      </span>
    </div>
    <div style={{ textAlign: "center", marginTop: 10 }}>
      <div style={{ fontSize: 11, color: C.muted }}>Order code</div>
      <div style={{ fontFamily: display, fontWeight: 900, fontSize: 28, letterSpacing: "0.06em" }}>HN-4K7P2Q</div>
    </div>
    <div style={{ borderTop: "1px dashed #d6d3d1", borderBottom: "1px dashed #d6d3d1", margin: "10px 0", padding: "8px 0", fontSize: 13, display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <span>5 × Rice, Well-milled</span>
        <b>₱250.00</b>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <span>2 × Soy Sauce 1L</span>
        <b>₱104.00</b>
      </div>
    </div>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
      <span style={{ fontWeight: 600, fontSize: 14 }}>Total</span>
      <span style={{ fontFamily: display, fontWeight: 900, fontSize: 22 }}>₱354.00</span>
    </div>
    <div style={{ marginTop: 10, background: C.tealSoft, color: "#134e4a", borderRadius: 14, padding: 10, fontSize: 12, lineHeight: 1.35 }}>
      <b>Pay at the store.</b> Cash on pickup, no online payment. Set aside until <b>tomorrow, 10:05 AM</b>.
    </div>
  </div>
);

/** A small counter that ticks from `from` to `to` between frames `at` and `at + 20`. */
export const CountDown = ({ from, to, at, suffix = "" }: { from: number; to: number; at: number; suffix?: string }) => {
  const frame = useCurrentFrame();
  const v = Math.round(interpolate(frame, [at, at + 20], [from, to], clampOut));
  return (
    <span>
      {v}
      {suffix}
    </span>
  );
};
