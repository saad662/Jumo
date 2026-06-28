"use client";
import { useState, useRef, useCallback } from "react";
import { api, BatchResultItem } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileUp, Download, X, AlertCircle, CheckCircle2, AlertTriangle } from "lucide-react";

// Preview the CSV without running it through the backend
function previewCSV(text: string) {
  const lines = text.trim().split("\n").filter(Boolean);
  if (lines.length < 2) return { headers: [] as string[], rows: [] as string[][], total: 0, hasGroupId: false };
  const headers = lines[0].split(",").map(h => h.trim().replace(/['"]/g, ""));
  const hasGroupId = headers.some(h => h.toLowerCase() === "group_id");
  const rows = lines.slice(1, 6).map(l => l.split(",").map(c => c.trim().replace(/['"]/g, "")));
  return { headers, rows, total: lines.length - 1, hasGroupId };
}

function resultsToCsv(results: BatchResultItem[]): string {
  const header = "row_index,group_id,resistance_ohm,nc_correction,confidence_pct,conf_low,conf_high,drift_pct,warnings,error";
  const lines = results.map(r => [
    r.row_index,
    r.group_id ?? "",
    r.resistance ?? "",
    r.nc ?? "",
    r.confidence ? (r.confidence.score * 100).toFixed(1) : "",
    r.confidence?.low ?? "",
    r.confidence?.high ?? "",
    r.predicted_drift_pct ?? "",
    (r.warnings ?? []).join("; "),
    r.error ?? "",
  ].join(","));
  return [header, ...lines].join("\n");
}

export default function BatchPage() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<{ headers: string[]; rows: string[][]; total: number; hasGroupId: boolean } | null>(null);

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<BatchResultItem[]>([]);
  const [jobMeta, setJobMeta] = useState<{ jobId: string; success: number; failed: number } | null>(null);
  const [apiError, setApiError] = useState("");

  function processFile(f: File) {
    setFile(f); setResults([]); setJobMeta(null); setApiError("");
    const reader = new FileReader();
    reader.onload = e => setPreview(previewCSV(e.target?.result as string));
    reader.readAsText(f);
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f?.name.endsWith(".csv")) processFile(f);
  }, []);

  async function handleRun() {
    if (!file) return;
    setLoading(true); setApiError(""); setResults([]); setJobMeta(null);
    try {
      const resp = await api.predictBatch(file);
      setResults(resp.results);
      setJobMeta({ jobId: resp.job_id, success: resp.success_rows, failed: resp.failed_rows });
    } catch (e: unknown) {
      setApiError(e instanceof Error ? e.message : "Batch prediction failed");
    } finally {
      setLoading(false);
    }
  }

  function handleDownload() {
    const blob = new Blob([resultsToCsv(results)], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "laser_trim_predictions.csv"; a.click();
    URL.revokeObjectURL(url);
  }

  function handleClear() {
    setFile(null); setPreview(null); setResults([]); setJobMeta(null); setApiError("");
    if (fileRef.current) fileRef.current.value = "";
  }

  const done = jobMeta != null;

  return (
    <div style={{ maxWidth: 1040, margin: "0 auto", display: "flex", flexDirection: "column", gap: 32 }}>

      {/* Header */}
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(14,165,233,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <FileUp style={{ width: 18, height: 18, color: "#0ea5e9" }} />
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: "#0d1b2e", letterSpacing: "-0.5px" }}>Batch Prediction</h1>
        </div>
        <p style={{ fontSize: 14, color: "#64748b", lineHeight: 1.6, marginLeft: 46 }}>
          Upload a CSV with a <code style={{ background: "#f0f4f8", padding: "1px 6px", borderRadius: 5, fontSize: 13 }}>group_id</code> column plus any feature columns. All rows are predicted server-side.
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
            background: dragging ? "#f0f9ff" : "#f8fafc", transition: "all 0.2s",
          }}
        >
          <div style={{ width: 56, height: 56, borderRadius: 16, background: dragging ? "#e0f2fe" : "#f0f4f8", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
            <FileUp style={{ width: 26, height: 26, color: dragging ? "#0ea5e9" : "#94a3b8" }} />
          </div>
          <p style={{ fontWeight: 700, fontSize: 16, color: "#0d1b2e", marginBottom: 8 }}>
            Drop your CSV here or <span style={{ color: "#1a3560", textDecoration: "underline" }}>browse</span>
          </p>
          <p style={{ fontSize: 13, color: "#94a3b8" }}>
            Must include a <code>group_id</code> column · .csv files only
          </p>
          <input ref={fileRef} type="file" accept=".csv" style={{ display: "none" }}
            onChange={e => e.target.files?.[0] && processFile(e.target.files[0])} />
        </div>
      )}

      {/* File loaded — preview + actions */}
      {file && preview && (
        <Card>
          <CardHeader>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <CheckCircle2 style={{ width: 18, height: 18, color: "#059669" }} />
                <CardTitle style={{ fontSize: 14 }}>{file.name}</CardTitle>
                <span style={{ fontSize: 13, color: "#8898aa" }}>· {preview.total} rows</span>
              </div>
              <button onClick={handleClear} style={{ background: "none", border: "none", cursor: "pointer", color: "#94a3b8", padding: 4, borderRadius: 6 }}>
                <X style={{ width: 16, height: 16 }} />
              </button>
            </div>
          </CardHeader>
          <CardContent style={{ display: "flex", flexDirection: "column", gap: 20 }}>

            {/* Missing group_id warning */}
            {!preview.hasGroupId && (
              <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, padding: "12px 16px", fontSize: 13.5, color: "#991b1b" }}>
                <AlertCircle style={{ width: 16, height: 16, flexShrink: 0 }} />
                CSV is missing a <code>group_id</code> column — the backend will reject it.
              </div>
            )}

            {/* API error */}
            {apiError && (
              <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, padding: "12px 16px", fontSize: 13.5, color: "#991b1b" }}>
                {apiError}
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
                      {preview.headers.slice(0, 7).map(h => (
                        <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontWeight: 600, color: h.toLowerCase() === "group_id" ? "#1a3560" : "#64748b", whiteSpace: "nowrap" }}>{h}</th>
                      ))}
                      {preview.headers.length > 7 && <th style={{ padding: "10px 14px", color: "#94a3b8" }}>+{preview.headers.length - 7} more</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {preview.rows.map((row, i) => (
                      <tr key={i} style={{ borderTop: "1px solid #f0f4f8" }}>
                        {row.slice(0, 7).map((cell, j) => (
                          <td key={j} style={{ padding: "9px 14px", color: "#374151", fontFamily: "ui-monospace, monospace", fontSize: 12 }}>{cell || "—"}</td>
                        ))}
                        {row.length > 7 && <td style={{ padding: "9px 14px", color: "#b0bec5" }}>…</td>}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Loading state */}
            {loading && (
              <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#64748b", fontSize: 14 }}>
                <div style={{ width: 18, height: 18, border: "2px solid #e2e8f0", borderTopColor: "#1a3560", borderRadius: "50%", animation: "spin 0.9s linear infinite" }} />
                Sending to backend — predicting all {preview.total} rows…
              </div>
            )}

            {/* Success summary */}
            {done && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, padding: "14px 16px", background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 10 }}>
                <span style={{ fontSize: 13.5, color: "#15803d", fontWeight: 600 }}>
                  ✓ Job complete
                </span>
                <span style={{ fontSize: 13, color: "#166534" }}>
                  {jobMeta!.success} succeeded · {jobMeta!.failed} failed
                </span>
                <span style={{ fontSize: 12, color: "#86efac", marginLeft: "auto", fontFamily: "ui-monospace, monospace" }}>
                  job_id: {jobMeta!.jobId.slice(0, 8)}…
                </span>
              </div>
            )}

            {/* Actions */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, paddingTop: 4, borderTop: "1px solid #eef1f6" }}>
              {!done && (
                <Button onClick={handleRun} loading={loading} disabled={!preview.hasGroupId}>
                  Run Predictions
                </Button>
              )}
              {done && (
                <Button onClick={handleDownload} variant="secondary">
                  <Download style={{ width: 15, height: 15 }} />
                  Download Results CSV
                </Button>
              )}
              <Button variant="ghost" onClick={handleClear}>Clear</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results table */}
      {results.length > 0 && (
        <Card>
          <CardHeader>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <CardTitle>{results.length} Results</CardTitle>
              {jobMeta && jobMeta.failed > 0 && (
                <Badge variant="error">{jobMeta.failed} failed rows</Badge>
              )}
            </div>
          </CardHeader>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                  {["Row", "Group ID", "Resistance (Ω)", "NC", "Confidence", "Interval", "Drift %", "Status"].map(h => (
                    <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontWeight: 600, color: "#64748b", whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {results.slice(0, 200).map((r, i) => {
                  const pct = r.confidence ? Math.round(r.confidence.score * 100) : null;
                  const barColor = pct == null ? "#e2e8f0" : pct >= 85 ? "#059669" : pct >= 70 ? "#d97706" : "#dc2626";
                  return (
                    <tr key={r.row_index} style={{ borderTop: "1px solid #f0f4f8", background: r.error ? "#fef9f9" : i % 2 ? "#fafbfc" : "white" }}>
                      <td style={{ padding: "10px 16px", color: "#94a3b8", fontFamily: "ui-monospace, monospace" }}>{r.row_index}</td>
                      <td style={{ padding: "10px 16px", color: "#374151", fontFamily: "ui-monospace, monospace", fontSize: 12 }}>{r.group_id ?? "—"}</td>
                      <td style={{ padding: "10px 16px", color: "#1a3560", fontFamily: "ui-monospace, monospace", fontWeight: 600 }}>
                        {r.resistance != null ? r.resistance.toFixed(4) : "—"}
                      </td>
                      <td style={{ padding: "10px 16px", fontFamily: "ui-monospace, monospace", fontWeight: 600, color: r.nc != null ? (r.nc >= 0 ? "#059669" : "#dc2626") : "#8898aa" }}>
                        {r.nc != null ? `${r.nc >= 0 ? "+" : ""}${r.nc.toFixed(4)}` : "—"}
                      </td>
                      <td style={{ padding: "10px 16px" }}>
                        {pct != null ? (
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <div style={{ width: 56, height: 6, background: "#f0f4f8", borderRadius: 99, overflow: "hidden" }}>
                              <div style={{ height: "100%", width: `${pct}%`, background: barColor, borderRadius: 99 }} />
                            </div>
                            <span style={{ fontWeight: 600, color: "#374151", fontFamily: "ui-monospace, monospace" }}>{pct}%</span>
                          </div>
                        ) : "—"}
                      </td>
                      <td style={{ padding: "10px 16px", color: "#64748b", fontFamily: "ui-monospace, monospace", fontSize: 12 }}>
                        {r.confidence?.low != null && r.confidence?.high != null
                          ? `[${r.confidence.low.toFixed(2)}, ${r.confidence.high.toFixed(2)}]`
                          : "—"}
                      </td>
                      <td style={{ padding: "10px 16px", color: "#64748b", fontFamily: "ui-monospace, monospace", fontSize: 12 }}>
                        {r.predicted_drift_pct != null ? `${r.predicted_drift_pct >= 0 ? "+" : ""}${r.predicted_drift_pct.toFixed(4)}%` : "—"}
                      </td>
                      <td style={{ padding: "10px 16px" }}>
                        {r.error ? (
                          <div style={{ display: "flex", alignItems: "center", gap: 5, color: "#dc2626", fontSize: 12 }}>
                            <AlertCircle style={{ width: 12, height: 12 }} />
                            {r.error.slice(0, 40)}
                          </div>
                        ) : r.warnings?.length ? (
                          <div style={{ display: "flex", alignItems: "center", gap: 5, color: "#d97706", fontSize: 12 }}>
                            <AlertTriangle style={{ width: 12, height: 12 }} />
                            {r.warnings.length} warning{r.warnings.length > 1 ? "s" : ""}
                          </div>
                        ) : (
                          <Badge variant="success">OK</Badge>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {results.length > 200 && (
              <div style={{ padding: "12px 16px", background: "#f8fafc", borderTop: "1px solid #e2e8f0", fontSize: 13, color: "#64748b" }}>
                Showing first 200 of {results.length} rows · Download CSV for all results
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
