import { Easing, Interactive, interpolate } from "remotion";
import { useCurrentFrame, useVideoConfig } from "../time";
import { ChatHeader, InputBar, PiloReply, PiloTyping, ProductCard, ReplyText, UserBubble } from "../components/ChatUI";
import { Phone } from "../components/Phone";
import { Points } from "../components/Points";
import { display } from "../theme";

/** The chat on the phone: two real questions from the demo script, answered from live stock. */
const ChatScreen = () => (
  <>
    <ChatHeader store="Mang Ben Hardware" initials="MB" />
    <div style={{ padding: "8px 14px", display: "flex", flexDirection: "column", gap: 12 }}>
      <UserBubble at={62}>May 2-inch PVC pipe kayo?</UserBubble>
      <PiloTyping from={70} to={104} />
      <PiloReply at={104}>
        <ReplyText>Meron po! Here&apos;s what&apos;s on the shelf:</ReplyText>
        <ProductCard name='PVC Pipe 2" (10 ft)' price="₱185.00" unit="pc" status="in" note="Updated 2 hours ago" />
      </PiloReply>
      <UserBubble at={186}>teplon tape?</UserBubble>
      <PiloTyping from={192} to={222} />
      <PiloReply at={222}>
        <ReplyText>Teflon Tape po, only a few left. Punta na kayo bago maubos!</ReplyText>
        <ProductCard name="Teflon Tape" price="₱15.00" unit="roll" status="few" />
      </PiloReply>
    </div>
    <InputBar
      messages={[
        { text: "May 2-inch PVC pipe kayo?", typeFrom: 14, sendAt: 62 },
        { text: "teplon tape?", typeFrom: 150, sendAt: 186 },
      ]}
    />
  </>
);

const AskPiloInner = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      <div style={{ position: "absolute", left: 140, top: 0, bottom: 0, width: 900, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <Interactive.Div
          name="Ask headline"
          style={{
            fontFamily: display,
            fontWeight: 900,
            fontSize: 108,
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
          Ask the store before you go.
        </Interactive.Div>
        <Points from={30} gap={40} items={["English, Filipino or Taglish", "Answers from the live shelf", "Typos and nicknames still work"]} />
      </div>
      <Phone
        name="Customer phone"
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
        <ChatScreen />
      </Phone>
    </>
  );
};

/** Customers ask Pilo in their own words and get answers from the live inventory. */
export const AskPilo = Interactive.create({ Component: AskPiloInner, layout: "absolute-fill" });
