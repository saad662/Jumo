import { HTMLAttributes } from "react";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "warning" | "error" | "info";
}

const styles = {
  default: { background: "#f0f4f8", color: "#4a5568", border: "1px solid #dde3ec" },
  success: { background: "#ecfdf5", color: "#065f46", border: "1px solid #a7f3d0" },
  warning: { background: "#fffbeb", color: "#92400e", border: "1px solid #fde68a" },
  error: { background: "#fef2f2", color: "#991b1b", border: "1px solid #fecaca" },
  info: { background: "#eff6ff", color: "#1e40af", border: "1px solid #bfdbfe" },
};

export function Badge({ variant = "default", style, ...props }: BadgeProps) {
  return (
    <span
      style={{ display: "inline-flex", alignItems: "center", padding: "3px 9px", borderRadius: 99, fontSize: 11, fontWeight: 600, gap: 4, ...styles[variant], ...style }}
      {...props}
    />
  );
}
