import { PredictionResult } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Target, Zap, Layers } from "lucide-react";

export function ResultPanel({ result, sensorType }: { result: PredictionResult; sensorType: string }) {
  const confPct = Math.round(result.confidence.score * 100);
  const confVariant = confPct >= 90 ? "success" : confPct >= 75 ? "warning" : "error";
  const confColor = confPct >= 90 ? "#059669" : confPct >= 75 ? "#d97706" : "#dc2626";
  const confBg = confPct >= 90 ? "#ecfdf5" : confPct >= 75 ? "#fffbeb" : "#fef2f2";

  return (
    <div>
      {/* Header row */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
        <div style={{ width: 3, height: 18, background: "#059669", borderRadius: 99 }} />
        <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#8898aa" }}>
          Prediction Results
        </span>
        <div style={{ marginLeft: "auto" }}>
          <Badge variant="info">{sensorType}</Badge>
        </div>
      </div>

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
          <CardContent style={{ padding: "16px 24px 20px" }}>
            <div style={{ fontSize: 36, fontWeight: 800, color: "#1a3560", fontFamily: "ui-monospace, monospace", letterSpacing: "-1px", lineHeight: 1 }}>
              {result.resistance.toFixed(2)}
            </div>
            <div style={{ fontSize: 13, color: "#8898aa", marginTop: 6 }}>Ω at 0°C</div>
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
          <CardContent style={{ padding: "16px 24px 20px" }}>
            <div style={{ fontSize: 36, fontWeight: 800, color: "#d97706", fontFamily: "ui-monospace, monospace", letterSpacing: "-1px", lineHeight: 1 }}>
              {result.nc >= 0 ? "+" : ""}{result.nc.toFixed(2)}
            </div>
            <div style={{ fontSize: 13, color: "#8898aa", marginTop: 6 }}>Nominal Correction (NCTr)</div>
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
          <CardContent style={{ padding: "16px 24px 20px" }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 10 }}>
              <div style={{ fontSize: 36, fontWeight: 800, color: confColor, fontFamily: "ui-monospace, monospace", letterSpacing: "-1px", lineHeight: 1 }}>
                {confPct}%
              </div>
              <Badge variant={confVariant}>{confPct >= 90 ? "High" : confPct >= 75 ? "Medium" : "Low"}</Badge>
            </div>
            {/* Bar */}
            <div style={{ height: 6, background: "#eef1f6", borderRadius: 99, overflow: "hidden", marginBottom: 8 }}>
              <div style={{ height: "100%", width: `${confPct}%`, background: confColor, borderRadius: 99, transition: "width 0.6s ease" }} />
            </div>
            <div style={{ fontSize: 12, color: "#8898aa", fontFamily: "ui-monospace, monospace" }}>
              [{result.confidence.low.toFixed(2)} — {result.confidence.high.toFixed(2)}] Ω
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
