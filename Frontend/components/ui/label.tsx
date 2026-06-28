import { LabelHTMLAttributes } from "react";
export function Label({ style, ...props }: LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#4a5568", marginBottom: 6, letterSpacing: "0.01em", ...style }}
      {...props}
    />
  );
}
