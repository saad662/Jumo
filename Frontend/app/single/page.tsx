"use client";
import { useState, useEffect, useCallback } from "react";
import { api, GroupListItem, FieldSchema, PredictResponse } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResultPanel } from "@/components/ResultPanel";
import { ChevronDown, ChevronUp, RotateCcw, Cpu, Info, Loader2 } from "lucide-react";

export default function SinglePage() {
  // Groups
  const [groups, setGroups] = useState<GroupListItem[]>([]);
  const [groupsLoading, setGroupsLoading] = useState(true);
  const [groupsError, setGroupsError] = useState("");

  // Selected group + dynamic schema
  const [groupId, setGroupId] = useState("");
  const [fields, setFields] = useState<FieldSchema[]>([]);
  const [schemaLoading, setSchemaLoading] = useState(false);

  // Form values
  const [values, setValues] = useState<Record<string, string>>({});
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Prediction
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictResponse | null>(null);
  const [error, setError] = useState("");

  // Fetch groups on mount
  useEffect(() => {
    api.groups()
      .then(setGroups)
      .catch(e => setGroupsError(e.message))
      .finally(() => setGroupsLoading(false));
  }, []);

  // Fetch schema when group changes
  useEffect(() => {
    if (!groupId) { setFields([]); return; }
    setSchemaLoading(true);
    setFields([]);
    setValues({});
    setResult(null);
    api.schema(groupId)
      .then(s => {
        setFields(s.fields);
        // pre-fill defaults
        const defaults: Record<string, string> = {};
        s.fields.forEach(f => {
          if (f.default_value != null) defaults[f.name] = String(f.default_value);
        });
        setValues(defaults);
      })
      .catch(e => setError(e.message))
      .finally(() => setSchemaLoading(false));
  }, [groupId]);

  async function handlePredict() {
    if (!groupId) { setError("Please select a sensor group."); return; }

    // Check required fields
    const missing = fields.filter(f => f.is_required && !values[f.name]?.trim());
    if (missing.length) {
      setError(`Required fields missing: ${missing.map(f => f.label).join(", ")}`);
      return;
    }

    setError(""); setLoading(true); setResult(null);

    // Build features object — cast numbers
    const features: Record<string, unknown> = {};
    fields.forEach(f => {
      const raw = values[f.name];
      if (raw == null || raw === "") return;
      if (f.data_type === "number") features[f.name] = parseFloat(raw);
      else if (f.data_type === "boolean") features[f.name] = raw === "true";
      else features[f.name] = raw;
    });

    try {
      const res = await api.predictSingle(groupId, features);
      setResult(res);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Prediction failed");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setGroupId(""); setValues({}); setFields([]);
    setResult(null); setError(""); setShowAdvanced(false);
  }

  const basicFields = fields.filter(f => f.section === "basic");
  const advFields   = fields.filter(f => f.section === "advanced");

  function renderField(f: FieldSchema) {
    return (
      <div key={f.name}>
        <Label htmlFor={f.name} style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {f.label}
          {f.unit && <span style={{ color: "#b0bec5", fontWeight: 400 }}>({f.unit})</span>}
          {f.is_required && <span style={{ color: "#dc2626" }}>*</span>}
          {f.is_key_field && (
            <span title="Key field — strongly influences prediction" style={{ color: "#2563eb", cursor: "help" }}>
              <Info style={{ width: 11, height: 11, display: "inline" }} />
            </span>
          )}
        </Label>

        {f.data_type === "boolean" ? (
          <Select
            id={f.name}
            value={values[f.name] ?? ""}
            onChange={e => setValues(v => ({ ...v, [f.name]: e.target.value }))}
          >
            <option value="">— select —</option>
            <option value="true">Yes</option>
            <option value="false">No</option>
          </Select>
        ) : (
          <Input
            id={f.name}
            type={f.data_type === "number" ? "number" : "text"}
            placeholder={f.is_required ? "required" : "optional"}
            value={values[f.name] ?? ""}
            onChange={e => setValues(v => ({ ...v, [f.name]: e.target.value }))}
            step={f.data_type === "number" ? "any" : undefined}
          />
        )}
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 920, margin: "0 auto", display: "flex", flexDirection: "column", gap: 32 }}>

      {/* Header */}
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(26,53,96,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Cpu style={{ width: 18, height: 18, color: "#1a3560" }} />
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: "#0d1b2e", letterSpacing: "-0.5px" }}>Single Prediction</h1>
        </div>
        <p style={{ fontSize: 14, color: "#64748b", lineHeight: 1.6, marginLeft: 46 }}>
          Select a sensor group, fill in parameters, and get resistance, NC, and confidence predictions.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle style={{ fontSize: 15 }}>Sensor Configuration</CardTitle>
        </CardHeader>
        <CardContent style={{ display: "flex", flexDirection: "column", gap: 28 }}>

          {/* Group selector */}
          <div>
            <Label htmlFor="group-select" style={{ fontSize: 13 }}>
              Sensor Group <span style={{ color: "#dc2626" }}>*</span>
            </Label>
            {groupsLoading ? (
              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 0", color: "#8898aa", fontSize: 14 }}>
                <Loader2 style={{ width: 15, height: 15, animation: "spin 1s linear infinite" }} />
                Loading groups…
              </div>
            ) : groupsError ? (
              <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, padding: "10px 14px", fontSize: 13, color: "#991b1b" }}>
                Could not load groups: {groupsError}
              </div>
            ) : (
              <Select id="group-select" value={groupId} onChange={e => setGroupId(e.target.value)}>
                <option value="">— Select sensor group —</option>
                {groups.map(g => (
                  <option key={g.group_id} value={g.group_id}>
                    {g.group_id} ({g.decision})
                  </option>
                ))}
              </Select>
            )}
          </div>

          {/* Schema loading spinner */}
          {schemaLoading && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#8898aa", fontSize: 14 }}>
              <Loader2 style={{ width: 15, height: 15, animation: "spin 1s linear infinite" }} />
              Loading form fields…
            </div>
          )}

          {/* Basic fields */}
          {basicFields.length > 0 && (
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
                <div style={{ width: 3, height: 16, background: "#1a3560", borderRadius: 99 }} />
                <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.07em", textTransform: "uppercase", color: "#8898aa" }}>
                  Key Parameters
                </span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
                {basicFields.map(renderField)}
              </div>
            </div>
          )}

          {/* Advanced collapsible */}
          {advFields.length > 0 && (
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
                  ({advFields.length} fields — all optional)
                </span>
                <span style={{ marginLeft: "auto", color: "#b0bec5" }}>
                  {showAdvanced ? <ChevronUp style={{ width: 16, height: 16 }} /> : <ChevronDown style={{ width: 16, height: 16 }} />}
                </span>
              </button>
              {showAdvanced && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 14, marginTop: 20 }}>
                  {advFields.map(renderField)}
                </div>
              )}
            </div>
          )}

          {/* Error */}
          {error && (
            <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, padding: "12px 16px", fontSize: 14, color: "#991b1b" }}>
              {error}
            </div>
          )}

          {/* Actions */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, paddingTop: 8, borderTop: "1px solid #eef1f6" }}>
            <Button onClick={handlePredict} loading={loading} size="lg" disabled={!groupId || schemaLoading}>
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
          <ResultPanel result={result} />
        </div>
      )}
    </div>
  );
}
