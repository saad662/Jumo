"use client";
import { SelectHTMLAttributes, forwardRef } from "react";

const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  ({ children, style, ...props }, ref) => (
    <select
      ref={ref}
      style={{
        width: "100%",
        padding: "9px 36px 9px 13px",
        fontSize: 14,
        background: "#fafbfc",
        border: "1.5px solid #dde3ec",
        borderRadius: 10,
        color: "#0d1b2e",
        cursor: "pointer",
        appearance: "none",
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 16 16'%3E%3Cpath fill='%238898aa' d='M4 6l4 4 4-4'/%3E%3C/svg%3E")`,
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right 10px center",
        outline: "none",
        fontFamily: "inherit",
        transition: "border-color 0.15s, box-shadow 0.15s",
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
    >
      {children}
    </select>
  )
);
Select.displayName = "Select";
export { Select };
