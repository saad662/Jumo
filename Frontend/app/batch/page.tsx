"use client";
import { useState, useRef, useCallback } from "react";
import { SENSOR_TYPES, mockPredict, BatchRow } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileUp, Download, X, AlertCircle, CheckCircle2 } from "lucide-react";

interface ParsedRow {
  id: number; sensor_type: string; raw: Record<string, string>; error?: string;
}

function parseCSV(text: string) {
  const lines = text.trim().split("\n").filter(Boolean);
  if (lines.length < 2) return { rows: [] as ParsedRow[], headers: [] as string[], skipped: 0 };
  const headers = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/['"]/g, ""));
  const stIdx = headers.findIndex(h => h.includes("sensor") || h.includes("type") || h === "sensor_type");
  const rows: ParsedRow[] = [];
  let skipped = 0;
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",").map(c => c.trim().replace(/['"]/g, ""));
    const raw: Record<string, string> = {};
    headers.forEach((h, j) => { raw[h] = cols[j] || ""; });
    const sensorType = stIdx >= 0 ? cols[stIdx] : "";
    if (!sensorType || !SENSOR_TYPES.includes(sensorType)) {
      skipped++;
      rows.push({ id: i, sensor_type: sensorType || "—", raw, error: "Unknown or missing sensor type" });
    } else {
      rows.push({ id: i, sensor_type: sensorType, raw });
    }
  }
  return { rows, headers, skipped };
}

function rowsToCSV(results: BatchRow[]) {
  const header = "row_id,sensor_type,resistance_ohm,nc_correction,confidence_pct,conf_low,conf_high";
  return [header, ...results.map(r =>
    `${r.id},${r.sensor_type},${r.resistance},${r.nc},${(r.confidence.score * 100).toFixed(1)},${r.confidence.low},${r.confidence.high}`
  )].join("\n");
}

export default function BatchPage() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ParsedRow[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [skipped, setSkipped] = useState(0);
  const [results, setResults] = useState<BatchRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  function processFile(f: File) {
    setFile(f); setResults([]); setDone(false);
    const reader = new FileReader();
    reader.onload = e => {
      const { rows, headers: h, skipped: s } = parseCSV(e.target?.result as string);
      setHeaders(h); setPreview(rows.slice(0, 5)); setSkipped(s);
    };
    reader.readAsText(f);
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f?.name.endsWith(".csv")) processFile(f);
  }, []);

  async function handleRun() {
    if (!file) return;
    setLoading(true); setProgress(0); setDone(false);
    const reader = new FileReader();
    reader.onload = async e => {
      const { rows } = parseCSV(e.target?.result as string);
      const valid = rows.filter(r => !r.error);
      const out: BatchRow[] = [];
      for (let i = 0; i < valid.length; i++) {
        await new Promise(res => setTimeout(res, 15));
        const pred = mockPredict(valid[i].sensor_type);
        out.push({ id: valid[i].id, sensor_type: valid[i].sensor_type, ...pred, status: "ok" });
        setProgress(Math.round(((i + 1) / valid.length) * 100));
      }
      setResults(out); setLoading(false); setDone(true);
    };
    reader.readAsText(file);
  }

  function handleDownload() {
    const blob = new Blob([rowsToCSV(results)], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "laser_trim_predictions.csv"; a.click();
    URL.revokeObjectURL(url);
  }

  function handleClear() {
    setFile(null); setPreview([]); setHeaders([]); setResults([]);
    setSkipped(0); setDone(false); setProgress(0);
    if (fileRef.current) fileRef.current.value = "";
  }

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", display: "flex", flexDirection: "column", gap: 32 }}>

      {/* Header */}
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(14,165,233,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <FileUp style={{ width: 18, height: 18, color: "#0ea5e9" }} />
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: "#0d1b2e", letterSpacing: "-0.5px" }}>Batch Prediction</h1>
        </div>
        <p style={{ fontSize: 14, color: "#64748b", lineHeight: 1.6, marginLeft: 46 }}>
          Upload a CSV with a <code style={{ background: "#f0f4f8", padding: "1px 6px", borderRadius: 5, fontSize: 13 }}>sensor_type</code> column. Predictions run for every valid row.
        </p>
      </div>

      {/* Drop zone */}
      {!file && (
        <div
          onDrop={handleDrop}
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onClick={() => fileRef.current?.click()}
          style={{
            border: `2px dashed ${dragging ? "#0ea5e9" : "#c9d4e0"}`,
            borderRadius: 16, padding: "64px 40px", textAlign: "center", cursor: "pointer",
            background: dragging ? "#f0f9ff" : "#f8fafc",
            transition: "all 0.2s",
          }}
        >
          <div style={{ width: 56, height: 56, borderRadius: 16, background: dragging ? "#e0f2fe" : "#f0f4f8", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
            <FileUp style={{ width: 26, height: 26, color: dragging ? "#0ea5e9" : "#94a3b8" }} />
          </div>
          <p style={{ fontWeight: 700, fontSize: 16, color: "#0d1b2e", marginBottom: 8 }}>
            Drop your CSV here or <span style={{ color: "#1a3560", textDecoration: "underline" }}>browse</span>
          </p>
          <p style={{ fontSize: 13, color: "#94a3b8" }}>Must include a <code>sensor_type</code> column · .csv files only</p>
          <input ref={fileRef} type="file" accept=".csv" style={{ display: "none" }}
            onChange={e => e.target.files?.[0] && processFile(e.target.files[0])} />
        </div>
      )}

      {/* File loaded */}
      {file && (
        <Card>
          <CardHeader>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <CheckCircle2 style={{ width: 18, height: 18, color: "#059669" }} />
                <CardTitle style={{ fontSize: 14 }}>{file.name}</CardTitle>
              </div>
              <button onClick={handleClear} style={{ background: "none", border: "none", cursor: "pointer", color: "#94a3b8", padding: 4, borderRadius: 6 }}>
                <X style={{ width: 16, height: 16 }} />
              </button>
            </div>
          </CardHeader>
          <CardContent style={{ display: "flex", flexDirection: "column", gap: 24 }}>

            {skipped > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 10, padding: "12px 16px", fontSize: 13.5, color: "#92400e" }}>
                <AlertCircle style={{ width: 16, height: 16, flexShrink: 0 }} />
                {skipped} row{skipped > 1 ? "s" : ""} will be skipped — missing or unknown sensor type
              </div>
            )}

            {/* Preview table */}
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.07em", textTransform: "uppercase", color: "#8898aa", marginBottom: 12 }}>
                Preview (first 5 rows)
              </div>
              <div style={{ overflowX: "auto", border: "1px solid #e2e8f0", borderRadius: 12 }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                  <thead>
                    <tr style={{ background: "#f8fafc" }}>
                      <th style={{ padding: "10px 14px", textAlign: "left", fontWeight: 600, color: "#64748b", whiteSpace: "nowrap" }}>#</th>
                      {headers.slice(0, 6).map(h => (
                        <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontWeight: 600, color: "#64748b", whiteSpace: "nowrap" }}>{h}</th>
                      ))}
                      {headers.length > 6 && <th style={{ padding: "10px 14px", color: "#94a3b8" }}>+{headers.length - 6} more</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {preview.map(row => (
                      <tr key={row.id} style={{ borderTop: "1px solid #f0f4f8", background: row.error ? "#fef9f9" : "transparent" }}>
                        <td style={{ padding: "9px 14px", color: "#94a3b8", fontFamily: "ui-monospace, monospace" }}>{row.id}</td>
                        {headers.slice(0, 6).map(h => (
                          <td key={h} style={{ padding: "9px 14px", color: "#374151", fontFamily: "ui-monospace, monospace" }}>{row.raw[h] || "—"}</td>
                        ))}
                        {headers.length > 6 && <td style={{ padding: "9px 14px", color: "#b0bec5" }}>…</td>}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Progress */}
            {loading && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#64748b", marginBottom: 8 }}>
                  <span>Running predictions…</span>
                  <span style={{ fontWeight: 600, fontFamily: "ui-monospace, monospace" }}>{progress}%</span>
                </div>
                <div style={{ height: 8, background: "#f0f4f8", borderRadius: 99, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${progress}%`, background: "linear-gradient(90deg, #1a3560, #2563eb)", borderRadius: 99, transition: "width 0.2s" }} />
                </div>
              </div>
            )}

            {/* Actions */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, paddingTop: 8, borderTop: "1px solid #eef1f6" }}>
              {!done && <Button onClick={handleRun} loading={loading}>Run Predictions</Button>}
              {done && (
                <Button onClick={handleDownload} variant="secondary">
                  <Download style={{ width: 15, height: 15 }} />
                  Download CSV
                </Button>
              )}
              <Button variant="ghost" onClick={handleClear}>Clear</Button>
              {done && (
                <div style={{ marginLeft: "auto" }}>
                  <Badge variant="success">
                    <CheckCircle2 style={{ width: 11, height: 11 }} />
                    {results.length} rows predicted
                  </Badge>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results table */}
      {results.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Results — {results.length} predictions</CardTitle>
          </CardHeader>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                  {["Row", "Sensor Type", "Resistance (Ω)", "NC Correction", "Confidence", "Interval (Ω)"].map(h => (
                    <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontWeight: 600, color: "#64748b", whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {results.slice(0, 100).map((r, i) => {
                  const pct = Math.round(r.confidence.score * 100);
                  const barColor = pct >= 90 ? "#059669" : pct >= 75 ? "#d97706" : "#dc2626";
                  return (
                    <tr key={r.id} style={{ borderTop: "1px solid #f0f4f8", background: i % 2 ? "#fafbfc" : "white" }}>
                      <td style={{ padding: "10px 16px", color: "#94a3b8", fontFamily: "ui-monospace, monospace" }}>{r.id}</td>
                      <td style={{ padding: "10px 16px", color: "#374151", fontFamily: "ui-monospace, monospace", fontSize: 12 }}>{r.sensor_type}</td>
                      <td style={{ padding: "10px 16px", color: "#1a3560", fontFamily: "ui-monospace, monospace", fontWeight: 600 }}>{r.resistance.toFixed(2)}</td>
                      <td style={{ padding: "10px 16px", fontFamily: "ui-monospace, monospace", fontWeight: 600, color: r.nc >= 0 ? "#059669" : "#dc2626" }}>
                        {r.nc >= 0 ? "+" : ""}{r.nc.toFixed(2)}
                      </td>
                      <td style={{ padding: "10px 16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div style={{ width: 60, height: 6, background: "#f0f4f8", borderRadius: 99, overflow: "hidden" }}>
                            <div style={{ height: "100%", width: `${pct}%`, background: barColor, borderRadius: 99 }} />
                          </div>
                          <span style={{ fontWeight: 600, color: "#374151", fontFamily: "ui-monospace, monospace" }}>{pct}%</span>
                        </div>
                      </td>
                      <td style={{ padding: "10px 16px", color: "#64748b", fontFamily: "ui-monospace, monospace", fontSize: 12 }}>
                        [{r.confidence.low.toFixed(1)}, {r.confidence.high.toFixed(1)}]
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {results.length > 100 && (
              <div style={{ padding: "12px 16px", background: "#f8fafc", borderTop: "1px solid #e2e8f0", fontSize: 13, color: "#64748b" }}>
                Showing first 100 of {results.length} rows · Download the CSV for all results
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
