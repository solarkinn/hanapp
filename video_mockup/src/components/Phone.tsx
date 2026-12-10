import type React from "react";
import { Interactive } from "remotion";
import { body, C } from "../theme";

const PhoneInner = ({ children, style }: { readonly children?: React.ReactNode; readonly style?: React.CSSProperties }) => (
  <div
    style={{
      position: "absolute",
      width: 418,
      height: 872,
      borderRadius: 64,
      background: "#101614",
      padding: 14,
      boxSizing: "border-box",
      boxShadow: "0 60px 120px -40px rgba(11,59,55,0.55), inset 0 0 0 2px #2a3330",
      ...style,
    }}
  >
    {/* Screen: 390 x 844, the size the app is designed for */}
    <div
      style={{
        position: "relative",
        width: 390,
        height: 844,
        borderRadius: 50,
        overflow: "hidden",
        background: C.paper,
        fontFamily: body,
        color: C.ink,
      }}
    >
      {children}
      {/* Dynamic Island */}
      <div
        style={{
          position: "absolute",
          top: 12,
          left: 135,
          width: 120,
          height: 34,
          borderRadius: 20,
          background: "#000",
          zIndex: 50,
        }}
      />
    </div>
  </div>
);

/** A phone frame holding one 390 x 844 app screen. Position it with `style`. */
export const Phone = Interactive.create({
  Component: PhoneInner,
  layout: "none",
});
