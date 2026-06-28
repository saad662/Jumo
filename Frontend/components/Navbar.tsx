"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, BarChart3, FileUp, Zap } from "lucide-react";

const NAV = [
  { href: "/", label: "Home", icon: Zap },
  { href: "/single", label: "Single Prediction", icon: Activity },
  { href: "/batch", label: "Batch Prediction", icon: FileUp },
  { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
];

export function Navbar() {
  const path = usePathname();
  return (
    <nav style={{
      background: "linear-gradient(135deg, #1a3560 0%, #0f2347 100%)",
      borderBottom: "1px solid rgba(255,255,255,0.08)",
      boxShadow: "0 4px 24px rgba(10,20,50,0.28)",
      position: "sticky", top: 0, zIndex: 50,
    }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
        
        {/* Logo */}
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 12, textDecoration: "none" }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "rgba(255,255,255,0.12)",
            border: "1px solid rgba(255,255,255,0.18)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <span style={{ color: "white", fontWeight: 800, fontSize: 13, letterSpacing: "-0.5px" }}>LT</span>
          </div>
          <div style={{ lineHeight: 1.3 }}>
            <span style={{ color: "white", fontWeight: 700, fontSize: 15, letterSpacing: "-0.3px" }}>Laser Trim</span>
            <span style={{ color: "rgba(125,211,252,0.85)", fontWeight: 400, fontSize: 15 }}> · Prediction Tool</span>
          </div>
        </Link>

        {/* Links */}
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = path === href;
            return (
              <Link key={href} href={href} style={{
                display: "flex", alignItems: "center", gap: 7,
                padding: "7px 16px", borderRadius: 9,
                background: active ? "rgba(255,255,255,0.15)" : "transparent",
                border: `1px solid ${active ? "rgba(255,255,255,0.18)" : "transparent"}`,
                color: active ? "white" : "rgba(255,255,255,0.6)",
                textDecoration: "none", fontSize: 13.5, fontWeight: 500,
                transition: "all 0.15s",
              }}>
                <Icon style={{ width: 14, height: 14, flexShrink: 0 }} />
                <span style={{ display: "none" }} className="md:!inline">{label}</span>
              </Link>
            );
          })}
        </div>

        {/* Status pill */}
        <div style={{
          display: "flex", alignItems: "center", gap: 8,
          background: "rgba(255,255,255,0.08)",
          border: "1px solid rgba(255,255,255,0.12)",
          borderRadius: 99, padding: "6px 14px",
        }}>
          <span className="pulse" style={{ width: 7, height: 7, borderRadius: "50%", background: "#34d399", display: "block", flexShrink: 0 }} />
          <span style={{ color: "rgba(255,255,255,0.7)", fontSize: 12.5 }}>Model v1 · loaded</span>
        </div>
      </div>
    </nav>
  );
}
