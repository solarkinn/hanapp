import { Easing, Interactive, interpolate } from "remotion";
import { useCurrentFrame, useVideoConfig } from "../time";
import { ChatHeader, InputBar, PiloReply, PiloTyping, ReplyText, UserBubble } from "../components/ChatUI";
import { Tap } from "../components/Decor";
import { CountDown, DraftCard, ReceiptCard } from "../components/OrderCards";
import { Phone } from "../components/Phone";
import { Points } from "../components/Points";
import { body, C, display } from "../theme";

// Frame marks for the ordering flow.
const SEND = 58;
const REPLY = 100;
const CONFIRM = 210;
const RECEIPT = 234;

const OrderScreen = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <ChatHeader store="Aling Rosa's Grocery" initials="AR" />
      <div
        style={{
          padding: "8px 14px",
          display: "flex",
          flexDirection: "column",
          gap: 12,
          // Scroll up a little when the taller receipt arrives.
          translate: `0px ${interpolate(frame, [RECEIPT, RECEIPT + 16], [0, -96], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) })}px`,
        }}
      >
        <UserBubble at={SEND}>Pabili po ng 5 kilong bigas at 2 toyo</UserBubble>
        <PiloTyping from={SEND + 6} to={REPLY} />
        <PiloReply at={REPLY}>
          <ReplyText>{frame < RECEIPT ? "Sige po! Check your order, then tap Confirm order." : "Reserved na po! Show this code at the counter."}</ReplyText>
          {frame < RECEIPT ? (
            <DraftCard pressAt={CONFIRM} />
          ) : (
            <div
              style={{
                opacity: interpolate(frame, [RECEIPT, RECEIPT + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
                scale: String(interpolate(frame, [RECEIPT, RECEIPT + 14], [0.92, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) })),
                transformOrigin: "top left",
              }}
            >
              <ReceiptCard />
            </div>
          )}
        </PiloReply>
      </div>
      <InputBar messages={[{ text: "Pabili po ng 5 kilong bigas at 2 toyo", typeFrom: 10, sendAt: SEND }]} placeholder="Ask Pilo…" />
      <Tap at={CONFIRM} x={201} y={567} />
    </>
  );
};

const PabiliInner = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      <Phone
        name="Ordering phone"
        style={{
          left: 220,
          top: 104,
          translate: interpolate(frame, [0, 0.9 * fps], ["0px 900px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        <OrderScreen />
      </Phone>

      {/* The owner's shelf, updating the moment the order is confirmed */}
      <Interactive.Div
        name="Shelf card"
        style={{
          position: "absolute",
          left: 600,
          top: 640,
          width: 330,
          padding: 22,
          borderRadius: 26,
          background: "white",
          fontFamily: body,
          boxShadow: "0 40px 80px -36px rgba(11,59,55,.45)",
          opacity: interpolate(frame, [7.9 * fps, 8.2 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          translate: interpolate(frame, [7.9 * fps, 8.4 * fps], ["40px 0px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        <div style={{ fontSize: 16, fontWeight: 700, color: C.teal }}>Aling Rosa&apos;s shelf</div>
        <div style={{ fontSize: 14, color: C.muted, marginTop: 2 }}>Updated automatically</div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14, fontSize: 22, fontWeight: 600 }}>
          <span>Rice</span>
          <span style={{ fontFamily: display, fontWeight: 900 }}>
            <CountDown from={120} to={115} at={RECEIPT + 14} suffix=" kg" />
          </span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 22, fontWeight: 600 }}>
          <span>Soy Sauce 1L</span>
          <span style={{ fontFamily: display, fontWeight: 900 }}>
            <CountDown from={38} to={36} at={RECEIPT + 14} />
          </span>
        </div>
      </Interactive.Div>

      <div style={{ position: "absolute", left: 1010, top: 0, bottom: 0, width: 800, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <Interactive.Div
          name="Pabili headline"
          style={{
            fontFamily: display,
            fontWeight: 900,
            fontSize: 100,
            lineHeight: 1,
            letterSpacing: "-0.03em",
            color: "#111827",
            opacity: interpolate(frame, [0, 0.5 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            translate: interpolate(frame, [0, 0.8 * fps], ["0px 40px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
          }}
        >
          Pabili sa chat. Bayad sa tindahan.
        </Interactive.Div>
        <Interactive.Div
          name="Pabili subtitle"
          style={{
            fontFamily: body,
            fontSize: 44,
            color: "#44403c",
            marginTop: 24,
            opacity: interpolate(frame, [0.4 * fps, 0.9 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        >
          Order through Pilo. Pay in cash when you pick up.
        </Interactive.Div>
        <Points from={110} gap={50} items={["Items set aside instantly", "No online payment needed", "Unclaimed after 24 hours? Back on the shelf"]} />
      </div>
    </>
  );
};

/** Ordering in the chat: draft, confirm, receipt, and the store's stock dropping on its own. */
export const Pabili = Interactive.create({ Component: PabiliInner, layout: "absolute-fill" });
