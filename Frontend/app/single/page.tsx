"use client";
import { useState } from "react";
import { SENSOR_TYPES, FIELD_DEFINITIONS, mockPredict, PredictionResult } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResultPanel } from "@/components/ResultPanel";
import { ChevronDown, ChevronUp, RotateCcw, Cpu, Info } from "lucide-react";

const KEY_FIELDS = FIELD_DEFINITIONS.filter(f => f.group === "key");
const ADV_FIELDS = FIELD_DEFINITIONS.filter(f => f.group === "advanced");

export default function SinglePage() {
  const [sensorType, setSensorType] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState("");

  async function handlePredict() {
    if (!sensorType) { setError("Please select a sensor type."); return; }
    setError(""); setLoading(true); setResult(null);
    await new Promise(r => setTimeout(r, 900));
    setResult(mockPredict(sensorType));
    setLoading(false);
  }

  function handleReset() {
    setSensorType(""); setValues({}); setResult(null); setError(""); setShowAdvanced(false);
  }

  function renderField(field: typeof FIELD_DEFINITIONS[0]) {
    return (
      <div key={field.key}>
        <Label htmlFor={field.key} style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {field.label}
          {field.unit && <span style={{ color: "#b0bec5", fontWeight: 400 }}>({field.unit})</span>}
          {field.description && (
            <span title={field.description} style={{ color: "#b0bec5", cursor: "help", display: "inline-flex" }}>
              <Info style={{ width: 11, height: 11 }} />
            </span>
          )}
        </Label>
        <Input
          id={field.key}
          type={field.type === "date" ? "date" : field.type === "number" ? "number" : "text"}
          placeholder={field.type === "date" ? undefined : "optional"}
          value={values[field.key] || ""}
          onChange={e => setValues(v => ({ ...v, [field.key]: e.target.value }))}
          step={field.type === "number" ? "any" : undefined}
        />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 920, margin: "0 auto", display: "flex", flexDirection: "column", gap: 32 }}>

      {/* Page header */}
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(26,53,96,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Cpu style={{ width: 18, height: 18, color: "#1a3560" }} />
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: "#0d1b2e", letterSpacing: "-0.5px" }}>Single Prediction</h1>
        </div>
        <p style={{ fontSize: 14, color: "#64748b", lineHeight: 1.6, marginLeft: 46 }}>
          Enter sensor parameters and get resistance, NC, and confidence predictions instantly.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle style={{ fontSize: 15 }}>Sensor Configuration</CardTitle>
        </CardHeader>
        <CardContent style={{ display: "flex", flexDirection: "column", gap: 32 }}>

          {/* Sensor type */}
          <div>
            <Label htmlFor="sensor-type" style={{ fontSize: 13 }}>
              Sensor Type <span style={{ color: "#dc2626" }}>*</span>
            </Label>
            <Select id="sensor-type" value={sensorType} onChange={e => setSensorType(e.target.value)}>
              <option value="">— Select sensor type —</option>
              {SENSOR_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </Select>
          </div>

          {/* Key fields */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
              <div style={{ width: 3, height: 16, background: "#1a3560", borderRadius: 99 }} />
              <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.07em", textTransform: "uppercase", color: "#8898aa" }}>
                Key Parameters
              </span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
              {KEY_FIELDS.map(renderField)}
            </div>
          </div>

          {/* Advanced collapsible */}
          <div style={{ borderTop: "1px solid #eef1f6", paddingTop: 20 }}>
            <button
              type="button"
              onClick={() => setShowAdvanced(v => !v)}
              style={{
                display: "flex", alignItems: "center", gap: 10, width: "100%",
                background: "none", border: "none", cursor: "pointer", padding: 0,
                fontSize: 11, fontWeight: 700, letterSpacing: "0.07em", textTransform: "uppercase",
                color: "#8898aa",
              }}
            >
              <div style={{ width: 3, height: 16, background: "#b0bec5", borderRadius: 99 }} />
              Advanced Fields
              <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0, fontSize: 12, color: "#b0bec5" }}>
                ({ADV_FIELDS.length} fields — all optional)
              </span>
              <span style={{ marginLeft: "auto", color: "#b0bec5" }}>
                {showAdvanced ? <ChevronUp style={{ width: 16, height: 16 }} /> : <ChevronDown style={{ width: 16, height: 16 }} />}
              </span>
            </button>

            {showAdvanced && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 14, marginTop: 20 }}>
                {ADV_FIELDS.map(renderField)}
              </div>
            )}
          </div>

          {/* Error */}
          {error && (
            <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, padding: "12px 16px", fontSize: 14, color: "#991b1b" }}>
              {error}
            </div>
          )}

          {/* Actions */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, paddingTop: 8, borderTop: "1px solid #eef1f6" }}>
            <Button onClick={handlePredict} loading={loading} size="lg">
              {!loading && <Cpu style={{ width: 16, height: 16 }} />}
              {loading ? "Predicting…" : "Run Prediction"}
            </Button>
            <Button variant="ghost" onClick={handleReset} size="md">
              <RotateCcw style={{ width: 14, height: 14 }} />
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {result && (
        <div className="animate-fadeinup">
          <ResultPanel result={result} sensorType={sensorType} />
        </div>
      )}
    </div>
  );
}
