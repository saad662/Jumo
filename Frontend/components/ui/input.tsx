import { cn } from "@/lib/utils";
import { InputHTMLAttributes, forwardRef } from "react";

const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, style, ...props }, ref) => (
    <input
      ref={ref}
      className={cn("w-full", className)}
      style={{
        padding: "9px 13px",
        fontSize: 14,
        background: "#fafbfc",
        border: "1.5px solid #dde3ec",
        borderRadius: 10,
        color: "#0d1b2e",
        outline: "none",
        width: "100%",
        fontFamily: "inherit",
        transition: "border-color 0.15s, box-shadow 0.15s, background 0.15s",
        ...style,
      }}
      onFocus={e => {
        e.target.style.borderColor = "#2563eb";
        e.target.style.boxShadow = "0 0 0 3px rgba(37,99,235,0.12)";
        e.target.style.background = "#fff";
      }}
      onBlur={e => {
        e.target.style.borderColor = "#dde3ec";
        e.target.style.boxShadow = "none";
        e.target.style.background = "#fafbfc";
      }}
      {...props}
    />
  )
);
Input.displayName = "Input";
export { Input };
