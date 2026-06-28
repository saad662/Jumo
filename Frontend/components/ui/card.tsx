import { HTMLAttributes } from "react";

export function Card({ style, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div style={{
      background: "#ffffff", borderRadius: 16,
      border: "1px solid #e2e8f0",
      boxShadow: "0 1px 4px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.04)",
      ...style,
    }} {...props} />
  );
}
export function CardHeader({ style, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div style={{ padding: "20px 28px 16px", borderBottom: "1px solid #eef1f6", ...style }} {...props} />;
}
export function CardTitle({ style, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 style={{ fontSize: 14, fontWeight: 600, color: "#0d1b2e", letterSpacing: "-0.2px", ...style }} {...props} />;
}
export function CardContent({ style, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div style={{ padding: "24px 28px", ...style }} {...props} />;
}
