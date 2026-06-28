import { ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "outline";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

const variantStyles: Record<string, React.CSSProperties> = {
  primary: {
    background: "linear-gradient(135deg, #1a3560 0%, #2a4f8a 100%)",
    color: "white", border: "1px solid #1a3560",
    boxShadow: "0 2px 8px rgba(26,53,96,0.35), inset 0 1px 0 rgba(255,255,255,0.12)",
  },
  secondary: { background: "#f0f4f8", color: "#1a3560", border: "1px solid #dde3ec" },
  ghost: { background: "transparent", color: "#4a5568", border: "1px solid transparent" },
  outline: { background: "white", color: "#0d1b2e", border: "1px solid #dde3ec", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" },
};
const sizeStyles: Record<string, React.CSSProperties> = {
  sm: { padding: "6px 14px", fontSize: 13, borderRadius: 8, gap: 6 },
  md: { padding: "9px 20px", fontSize: 14, borderRadius: 10, gap: 7 },
  lg: { padding: "11px 26px", fontSize: 15, borderRadius: 11, gap: 8 },
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", loading, children, disabled, style, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      style={{
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        fontWeight: 600, cursor: (disabled || loading) ? "not-allowed" : "pointer",
        opacity: (disabled || loading) ? 0.55 : 1,
        transition: "all 0.15s", fontFamily: "inherit",
        ...variantStyles[variant], ...sizeStyles[size], ...style,
      }}
      {...props}
    >
      {loading && (
        <svg className="animate-spin" style={{ width: 14, height: 14 }} fill="none" viewBox="0 0 24 24">
          <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      )}
      {children}
    </button>
  )
);
Button.displayName = "Button";
export { Button };
