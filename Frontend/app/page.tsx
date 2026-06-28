import Link from "next/link";
import { Activity, BarChart3, FileUp, ArrowRight, Layers, Zap, Target } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const S = {
  page: { display: "flex", flexDirection: "column" as const, gap: 40 },
  sectionLabel: { fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" as const, color: "#8898aa", marginBottom: 20 },
};

export default function Home() {
  return (
    <div style={S.page}>

      {/* ── Hero ── */}
      <div style={{
        position: "relative", overflow: "hidden", borderRadius: 20,
        background: "linear-gradient(135deg, #1a3560 0%, #0c1e40 100%)",
        padding: "56px 56px 52px", color: "white",
        boxShadow: "0 8px 40px rgba(10,20,60,0.22)",
      }}>
        {/* dot grid */}
        <div style={{
          position: "absolute", inset: 0, opacity: 0.06,
          backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }} />
        {/* glow */}
        <div style={{
          position: "absolute", top: -80, right: -80, width: 400, height: 400,
          borderRadius: "50%", background: "radial-gradient(circle, rgba(37,99,235,0.25) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />

        <div style={{ position: "relative", maxWidth: 600 }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            background: "rgba(255,255,255,0.1)", backdropFilter: "blur(8px)",
            borderRadius: 99, padding: "5px 14px", fontSize: 12,
            color: "rgba(255,255,255,0.8)", marginBottom: 24,
            border: "1px solid rgba(255,255,255,0.15)",
          }}>
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#34d399", display: "block" }} />
            Platinum Thin-Film · PRT Sensors · JUMO Production
          </div>

          <h1 style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.1, letterSpacing: "-1px", marginBottom: 16 }}>
            Laser Trim<br />
            <span style={{ color: "#7dd3fc" }}>Prediction Tool</span>
          </h1>
          <p style={{ fontSize: 16, lineHeight: 1.7, color: "rgba(255,255,255,0.65)", maxWidth: 520 }}>
            Predict final resistance at 0°C, nominal correction value (NC), and model confidence
            for platinum thin-film temperature sensors — before the laser trimming step.
          </p>
        </div>

        {/* formula watermark */}
        <div style={{
          position: "absolute", right: 48, top: 44,
          fontFamily: "ui-monospace, monospace", fontSize: 12,
          color: "rgba(255,255,255,0.18)", lineHeight: 1.8, textAlign: "right",
        }}>
          <div>R(t) = R₀·(1 + A·t + B·t²)</div>
          <div>TK = α = [R(100) − R(0)] / (R₀·100°C)</div>
          <div>R₀ ∈ &#123;100Ω, 500Ω, 1000Ω&#125;</div>
        </div>
      </div>

      {/* ── CTA Cards ── */}
      <div>
        <div style={S.sectionLabel}>Get Started</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
          {[
            {
              href: "/single", icon: Activity, iconColor: "#1a3560", iconBg: "rgba(26,53,96,0.08)",
              title: "Single Prediction",
              desc: "Enter one sensor record manually and get instant resistance, NC, and confidence predictions.",
            },
            {
              href: "/batch", icon: FileUp, iconColor: "#0ea5e9", iconBg: "rgba(14,165,233,0.08)",
              title: "Batch Prediction",
              desc: "Upload a CSV file with multiple sensor records and download predictions for all rows.",
            },
            {
              href: "/dashboard", icon: BarChart3, iconColor: "#7c3aed", iconBg: "rgba(124,58,237,0.08)",
              title: "Dashboard",
              desc: "Explore prediction trends, resistance distributions, and per-sensor-type breakdowns.",
            },
          ].map(({ href, icon: Icon, iconColor, iconBg, title, desc }) => (
            <Link key={href} href={href} style={{ textDecoration: "none" }}>
              <Card style={{ padding: 0, cursor: "pointer", transition: "all 0.2s", height: "100%" }}>
                <CardContent style={{ padding: 28 }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: 12,
                    background: iconBg, display: "flex", alignItems: "center", justifyContent: "center",
                    marginBottom: 20,
                  }}>
                    <Icon style={{ width: 20, height: 20, color: iconColor }} />
                  </div>
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15, color: "#0d1b2e", marginBottom: 8, letterSpacing: "-0.2px" }}>{title}</div>
                      <p style={{ fontSize: 13.5, color: "#64748b", lineHeight: 1.65 }}>{desc}</p>
                    </div>
                    <ArrowRight style={{ width: 16, height: 16, color: "#c0ccda", flexShrink: 0, marginTop: 2 }} />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* ── Model Outputs ── */}
      <div>
        <div style={S.sectionLabel}>Model Outputs</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
          {[
            {
              icon: Target, iconColor: "#1a3560", iconBg: "rgba(26,53,96,0.07)",
              accentColor: "#1a3560",
              title: "Resistance (Ω)",
              desc: "Predicted final resistance at 0°C — the value the sensor will have at selection/final test.",
            },
            {
              icon: Zap, iconColor: "#d97706", iconBg: "rgba(217,119,6,0.08)",
              accentColor: "#d97706",
              title: "NC · Nominal Correction",
              desc: "Recommended laser correction offset (NCTr). Applied by the laser to hit target resistance after subsequent processes.",
            },
            {
              icon: Layers, iconColor: "#059669", iconBg: "rgba(5,150,105,0.08)",
              accentColor: "#059669",
              title: "Confidence",
              desc: "Model certainty as a percentage plus a low–high prediction interval around the resistance value.",
            },
          ].map(({ icon: Icon, iconColor, iconBg, accentColor, title, desc }) => (
            <Card key={title} style={{ borderTop: `3px solid ${accentColor}` }}>
              <CardContent style={{ padding: 24 }}>
                <div style={{
                  width: 38, height: 38, borderRadius: 10,
                  background: iconBg, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16,
                }}>
                  <Icon style={{ width: 18, height: 18, color: iconColor }} />
                </div>
                <div style={{ fontWeight: 700, fontSize: 14, color: "#0d1b2e", marginBottom: 8 }}>{title}</div>
                <p style={{ fontSize: 13, color: "#64748b", lineHeight: 1.65 }}>{desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* ── Production Context ── */}
      <Card>
        <CardContent style={{ padding: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
            <div style={{ width: 3, height: 18, background: "#1a3560", borderRadius: 99 }} />
            <span style={S.sectionLabel as React.CSSProperties}>Production Context</span>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginBottom: 16 }}>
            {["Pre-Process", "→", "Clean Room", "→", "Laser Trim ★", "→", "Screen Printing", "→", "Backend", "→", "Selection"].map((step, i) => (
              <span key={i} style={
                step === "→"
                  ? { color: "#b0bec5", fontSize: 14, fontWeight: 400 }
                  : step === "Laser Trim ★"
                  ? { background: "#1a3560", color: "white", padding: "4px 12px", borderRadius: 8, fontSize: 13, fontWeight: 700 }
                  : { background: "#f0f4f8", color: "#4a5568", padding: "4px 12px", borderRadius: 8, fontSize: 13, fontWeight: 500, border: "1px solid #e2e8f0" }
              }>{step}</span>
            ))}
          </div>
          <p style={{ fontSize: 13.5, color: "#64748b", lineHeight: 1.7, maxWidth: 680 }}>
            The laser trim step must compensate for every process change that happens after it.
            This model predicts the nominal correction value (NCTr) so the sensor hits the target resistance at the final selection stage.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
