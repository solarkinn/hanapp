import type React from "react";
import { Easing, Interactive, interpolate } from "remotion";
import { useCurrentFrame, useVideoConfig } from "../time";
import { Pilo, Tap } from "../components/Decor";
import { Phone } from "../components/Phone";
import { Points } from "../components/Points";
import { body, C, clampOut, display } from "../theme";

// Frame marks: the chat order arrives, then the owner marks it paid.
const ARRIVE = 45;
const PAID = 215;

const Card = ({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) => (
  <div style={{ background: "white", borderRadius: 22, padding: 14, boxShadow: "0 18px 40px -24px rgba(17,24,39,.28)", ...style }}>{children}</div>
);

const DashboardScreen = () => {
  const frame = useCurrentFrame();
  const arrived = interpolate(frame, [ARRIVE, ARRIVE + 14], [0, 1], clampOut);
  const done = interpolate(frame, [PAID + 4, PAID + 16], [0, 1], clampOut);
  const sales = Math.round(interpolate(frame, [PAID + 6, PAID + 30], [2340, 2694], clampOut));
  const waiting = frame >= PAID + 6 ? 0 : frame >= ARRIVE ? 1 : 0;
  const bars = [0.25, 0.4, 0.3, 0.55, 0.7, 0.45, 0.6, 0.35];
  const pulse = 0.5 + 0.5 * Math.sin(frame / 6);

  return (
    <div style={{ padding: "58px 14px 0", display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontSize: 13, color: C.muted }}>Open now · until 9:00 PM</div>
        <span style={{ display: "flex", alignItems: "center", gap: 6, background: "white", borderRadius: 999, padding: "5px 10px", fontSize: 12, fontWeight: 600, boxShadow: "0 10px 24px -18px rgba(17,24,39,.35)" }}>
          <span style={{ width: 8, height: 8, borderRadius: 8, background: C.teal, boxShadow: `0 0 0 ${pulse * 5}px rgba(20,184,166,${0.35 - pulse * 0.3})` }} />
          Live
        </span>
      </div>
      <div style={{ fontFamily: display, fontWeight: 900, fontSize: 26, lineHeight: 1.1 }}>
        Magandang araw, <span style={{ color: C.teal }}>Rosa</span>!
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <Card>
          <div style={{ fontSize: 12, color: C.muted }}>Sales today</div>
          <div style={{ fontFamily: display, fontWeight: 900, fontSize: 24 }}>₱{sales.toLocaleString("en-PH")}</div>
          <div style={{ fontSize: 11, fontWeight: 700, color: C.teal }}>▲ 18% vs yesterday</div>
        </Card>
        <Card style={{ background: waiting ? C.amberSoft : "white" }}>
          <div style={{ fontSize: 12, color: C.muted }}>Waiting for pickup</div>
          <div style={{ fontFamily: display, fontWeight: 900, fontSize: 24 }}>{waiting}</div>
          <div style={{ fontSize: 11, fontWeight: 700, color: waiting ? C.amber : C.muted }}>{waiting ? "₱354.00 to collect" : "No orders waiting"}</div>
        </Card>
      </div>

      <Card>
        <div style={{ fontFamily: display, fontWeight: 800, fontSize: 17 }}>Orders to prepare</div>
        <div style={{ fontSize: 11, color: C.muted, marginBottom: 6 }}>Customers pay in cash when they pick up.</div>
        {frame < ARRIVE || done >= 1 ? (
          <div style={{ fontSize: 13, color: "#57534e", padding: "6px 0" }}>
            {frame < ARRIVE ? "No orders waiting." : "All caught up. Order HN-4K7P2Q was recorded as a sale."}
          </div>
        ) : (
          <div style={{ opacity: arrived * (1 - done), translate: `${(1 - arrived) * 40}px 0px` }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, display: "flex", gap: 6, alignItems: "center" }}>
                  HN-4K7P2Q <span style={{ background: C.teal, color: "white", borderRadius: 999, padding: "2px 8px", fontSize: 10 }}>New</span>
                </div>
                <div style={{ fontSize: 12 }}>
                  Ana Reyes · <span style={{ color: C.teal, fontWeight: 700 }}>09171234567</span>
                </div>
                <div style={{ fontSize: 12, color: "#57534e", marginTop: 2 }}>5 × Rice, 2 × Soy Sauce 1L</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontFamily: display, fontWeight: 900, fontSize: 17 }}>₱354.00</div>
                <div style={{ fontSize: 11, color: C.muted }}>23 hr left</div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <div style={{ background: C.teal, color: "white", borderRadius: 999, padding: "9px 14px", fontSize: 13, fontWeight: 700 }}>Paid &amp; picked up</div>
              <div style={{ color: "#57534e", borderRadius: 999, padding: "9px 10px", fontSize: 13, fontWeight: 600 }}>Cancel</div>
            </div>
          </div>
        )}
      </Card>

      <Card>
        <div style={{ fontFamily: display, fontWeight: 800, fontSize: 15, marginBottom: 10 }}>Sales today by hour</div>
        <div style={{ height: 80, display: "flex", alignItems: "flex-end", gap: 3, borderBottom: "1px solid #d6d3d1" }}>
          {bars.map((b, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                borderRadius: "4px 4px 0 0",
                background: C.teal,
                height: `${(i === bars.length - 1 ? b + interpolate(frame, [PAID + 6, PAID + 26], [0, 0.45], clampOut) : b) * 100}%`,
              }}
            />
          ))}
        </div>
      </Card>

      <Card style={{ display: "flex", gap: 10, alignItems: "center", padding: "10px 12px 10px 6px" }}>
        <Pilo size={46} head bob={false} />
        <div style={{ fontSize: 12.5, lineHeight: 1.35 }}>
          <b style={{ color: C.teal }}>Pilo</b>
          <br />
          Soy Sauce will run out in about 2 days at this week&apos;s pace.
        </div>
      </Card>

      {/* Confirmation toast after the tap */}
      <div
        style={{
          position: "absolute",
          left: 14,
          right: 14,
          top: 54,
          background: C.ink,
          color: "white",
          borderRadius: 16,
          padding: "12px 14px",
          fontSize: 13,
          fontWeight: 600,
          zIndex: 45,
          opacity: interpolate(frame, [PAID + 8, PAID + 14, PAID + 70, PAID + 80], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          translate: `0px ${interpolate(frame, [PAID + 8, PAID + 18], [-30, 0], clampOut)}px`,
        }}
      >
        ✓ Paid · ₱354.00 added to today&apos;s sales
      </div>
      <Tap at={PAID} x={86} y={492} />
    </div>
  );
};

const OwnerInner = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      <div style={{ position: "absolute", left: 140, top: 0, bottom: 0, width: 920, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <Interactive.Div
          name="Owner headline"
          style={{
            fontFamily: display,
            fontWeight: 900,
            fontSize: 104,
            lineHeight: 1,
            letterSpacing: "-0.03em",
            color: "white",
            opacity: interpolate(frame, [0, 0.5 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            translate: interpolate(frame, [0, 0.8 * fps], ["0px 40px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
          }}
        >
          The store owner sees it live.
        </Interactive.Div>
        <Interactive.Div
          name="Owner subtitle"
          style={{
            fontFamily: body,
            fontSize: 44,
            color: "rgba(255,255,255,0.85)",
            marginTop: 24,
            opacity: interpolate(frame, [0.4 * fps, 0.9 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        >
          An automated dashboard that updates every 30 seconds.
        </Interactive.Div>
        <Points dark from={60} gap={60} items={["New chat orders appear on their own", "Paid & picked up becomes a sale", "Pilo flags what to restock"]} />
      </div>
      <Phone
        name="Owner phone"
        style={{
          right: 200,
          top: 104,
          translate: interpolate(frame, [0, 0.9 * fps], ["0px 900px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        <DashboardScreen />
      </Phone>
    </>
  );
};

/** The owner's automated dashboard: the order lands, gets marked paid, and sales update. */
export const Owner = Interactive.create({ Component: OwnerInner, layout: "absolute-fill" });
