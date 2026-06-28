import { PredictResponse } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Target, Zap, Layers, AlertTriangle, Info, ShieldAlert } from "lucide-react";

// Decision banner config
const DECISION_CONFIG = {
  model: null, // no banner — normal ML prediction
  constant_nc: {
    icon: Info,
    bg: "#eff6ff", border: "#bfdbfe", color: "#1d4ed8",
    text: "Historical NC used — no ML model trained for this group. NC is the long-run average.",
  },
  operator: {
    icon: ShieldAlert,
    bg: "#fffbeb", border: "#fde68a", color: "#92400e",
    text: "Routed to operator — insufficient data or unstable NC line. The NC shown is unverified.",
  },
} as const;

export function ResultPanel({ result }: { result: PredictResponse }) {
  const confPct = Math.round(result.confidence.score * 100);
  const confColor = confPct >= 85 ? "#059669" : confPct >= 70 ? "#d97706" : "#dc2626";
  const confBg   = confPct >= 85 ? "#ecfdf5" : confPct >= 70 ? "#fffbeb" : "#fef2f2";
  const confLabel = confPct >= 85 ? "High" : confPct >= 70 ? "Medium" : "Low";
  const confVariant: "success"|"warning"|"error" = confPct >= 85 ? "success" : confPct >= 70 ? "warning" : "error";

  const banner = DECISION_CONFIG[result.decision as keyof typeof DECISION_CONFIG];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

      {/* Section label */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 3, height: 18, background: "#059669", borderRadius: 99 }} />
        <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#8898aa" }}>
          Prediction Results
        </span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
          <Badge variant="info">{result.group_id}</Badge>
        </div>
      </div>

      {/* Decision banner */}
      {banner && (() => {
        const Icon = banner.icon;
        return (
          <div style={{ display: "flex", alignItems: "flex-start", gap: 10, background: banner.bg, border: `1px solid ${banner.border}`, borderRadius: 10, padding: "12px 16px" }}>
            <Icon style={{ width: 16, height: 16, color: banner.color, flexShrink: 0, marginTop: 1 }} />
            <span style={{ fontSize: 13.5, color: banner.color, lineHeight: 1.5 }}>{banner.text}</span>
          </div>
        );
      })()}

      {/* Warnings from model */}
      {result.warnings.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {result.warnings.map((w, i) => (
            <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 8, background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 8, padding: "9px 14px" }}>
              <AlertTriangle style={{ width: 14, height: 14, color: "#d97706", flexShrink: 0, marginTop: 2 }} />
              <span style={{ fontSize: 13, color: "#92400e" }}>{w}</span>
            </div>
          ))}
        </div>
      )}

      {/* 3 result cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>

        {/* Resistance */}
        <Card style={{ borderTop: "3px solid #1a3560" }}>
          <CardHeader style={{ padding: "16px 24px 12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: 9, background: "rgba(26,53,96,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Target style={{ width: 15, height: 15, color: "#1a3560" }} />
              </div>
              <CardTitle>Resistance</CardTitle>
            </div>
          </CardHeader>
          <CardContent style={{ padding: "12px 24px 20px" }}>
            <div style={{ fontSize: 36, fontWeight: 800, color: "#1a3560", fontFamily: "ui-monospace, monospace", letterSpacing: "-1px", lineHeight: 1 }}>
              {result.resistance != null ? result.resistance.toFixed(4) : "—"}
            </div>
            <div style={{ fontSize: 13, color: "#8898aa", marginTop: 6 }}>Ω at 0°C (predicted final)</div>
            {result.predicted_drift_pct != null && (
              <div style={{ fontSize: 12, color: "#64748b", marginTop: 4, fontFamily: "ui-monospace, monospace" }}>
                Drift: {result.predicted_drift_pct >= 0 ? "+" : ""}{result.predicted_drift_pct.toFixed(4)}%
              </div>
            )}
          </CardContent>
        </Card>

        {/* NC */}
        <Card style={{ borderTop: "3px solid #d97706" }}>
          <CardHeader style={{ padding: "16px 24px 12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: 9, background: "rgba(217,119,6,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Zap style={{ width: 15, height: 15, color: "#d97706" }} />
              </div>
              <CardTitle>NC Correction</CardTitle>
            </div>
          </CardHeader>
          <CardContent style={{ padding: "12px 24px 20px" }}>
            <div style={{ fontSize: 36, fontWeight: 800, color: "#d97706", fontFamily: "ui-monospace, monospace", letterSpacing: "-1px", lineHeight: 1 }}>
              {result.nc != null ? `${result.nc >= 0 ? "+" : ""}${result.nc.toFixed(4)}` : "—"}
            </div>
            <div style={{ fontSize: 13, color: "#8898aa", marginTop: 6 }}>Nominal Correction (NCTr)</div>
            <div style={{ marginTop: 8 }}>
              <Badge variant={result.decision === "model" ? "info" : result.decision === "constant_nc" ? "warning" : "error"}>
                {result.decision === "model" ? "ML model" : result.decision === "constant_nc" ? "Historical avg" : "Operator default"}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Confidence */}
        <Card style={{ borderTop: `3px solid ${confColor}` }}>
          <CardHeader style={{ padding: "16px 24px 12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: 9, background: confBg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Layers style={{ width: 15, height: 15, color: confColor }} />
              </div>
              <CardTitle>Confidence</CardTitle>
            </div>
          </CardHeader>
          <CardContent style={{ padding: "12px 24px 20px" }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 10 }}>
              <div style={{ fontSize: 36, fontWeight: 800, color: confColor, fontFamily: "ui-monospace, monospace", letterSpacing: "-1px", lineHeight: 1 }}>
                {confPct}%
              </div>
              <Badge variant={confVariant}>{confLabel}</Badge>
            </div>
            <div style={{ height: 6, background: "#eef1f6", borderRadius: 99, overflow: "hidden", marginBottom: 8 }}>
              <div style={{ height: "100%", width: `${confPct}%`, background: confColor, borderRadius: 99, transition: "width 0.7s ease" }} />
            </div>
            {result.confidence.low != null && result.confidence.high != null ? (
              <div style={{ fontSize: 12, color: "#8898aa", fontFamily: "ui-monospace, monospace" }}>
                [{result.confidence.low.toFixed(2)} — {result.confidence.high.toFixed(2)}] Ω
              </div>
            ) : (
              <div style={{ fontSize: 12, color: "#b0bec5" }}>No interval available</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
