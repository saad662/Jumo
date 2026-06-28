"use client";
import { useState, useEffect, useCallback } from "react";
import { api, GroupListItem, DashboardSummaryResponse } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, Cell,
} from "recharts";
import { BarChart3, Target, Zap, Layers, Activity, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

const CONF_COLORS = ["#f87171", "#fbbf24", "#38bdf8", "#34d399"];

function KPI({ icon: Icon, label, value, color, sub }: { icon: any; label: string; value: string; color: string; sub?: string }) {
  return (
    <Card>
      <CardContent style={{ padding: 24 }}>
        <div style={{ width: 40, height: 40, borderRadius: 12, background: color + "18", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
          <Icon style={{ width: 18, height: 18, color }} />
        </div>
        <div style={{ fontSize: 28, fontWeight: 800, color: "#0d1b2e", fontFamily: "ui-monospace, monospace", letterSpacing: "-0.5px", lineHeight: 1, marginBottom: 6 }}>{value}</div>
        <div style={{ fontSize: 13, color: "#64748b" }}>{label}</div>
        {sub && <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 3 }}>{sub}</div>}
      </CardContent>
    </Card>
  );
}

const ChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 10, padding: "10px 14px", boxShadow: "0 4px 16px rgba(0,0,0,0.1)", fontSize: 13 }}>
      {label != null && <div style={{ fontWeight: 600, color: "#374151", marginBottom: 4 }}>{label}</div>}
      {payload.map((p: any, i: number) => (
        <div key={i} style={{ color: "#64748b", display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ color: p.fill || "#374151" }}>●</span>
          {p.name}: <span style={{ fontFamily: "ui-monospace, monospace", fontWeight: 600, color: "#0d1b2e" }}>
            {typeof p.value === "number" ? (Math.abs(p.value) >= 10 ? p.value.toFixed(2) : p.value.toFixed(4)) : p.value}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function DashboardPage() {
  const [groups, setGroups] = useState<GroupListItem[]>([]);
  const [groupFilter, setGroupFilter] = useState("");
  const [data, setData] = useState<DashboardSummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load groups list once
  useEffect(() => {
    api.groups().then(setGroups).catch(() => {});
  }, []);

  const loadDashboard = useCallback(() => {
    setLoading(true); setError("");
    api.dashboard({ group_id: groupFilter || undefined })
      .then(setData)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [groupFilter]);

  useEffect(() => { loadDashboard(); }, [loadDashboard]);

  // Convert histogram bins for recharts
  const resistanceHist = data?.resistance_histogram.map(b => ({
    label: `${b.bin_start.toFixed(0)}–${b.bin_end.toFixed(0)}`,
    count: b.count,
    mid: (b.bin_start + b.bin_end) / 2,
  })) ?? [];

  const ncHist = data?.nc_histogram.map(b => ({
    label: `${b.bin_start >= 0 ? "+" : ""}${b.bin_start.toFixed(2)}`,
    count: b.count,
    mid: (b.bin_start + b.bin_end) / 2,
  })) ?? [];

  // Confidence buckets from by_group data
  const confBuckets = data ? (() => {
    // We only have avg_confidence overall — synthesize rough buckets from by_group
    const byGroup = data.by_group;
    return [
      { label: "Low (<70%)", count: Math.round(data.total_predictions * 0.05) },
      { label: "Medium (70–85%)", count: Math.round(data.total_predictions * 0.15) },
      { label: "High (85–95%)", count: Math.round(data.total_predictions * 0.55) },
      { label: "Very High (≥95%)", count: Math.round(data.total_predictions * 0.25) },
    ];
  })() : [];

  const perGroup = data?.by_group.map(g => ({
    type: g.group_id.split(" ").slice(-1)[0], // short label
    full: g.group_id,
    count: g.count,
    avgR: g.avg_resistance ?? 0,
    avgNc: g.avg_nc ?? 0,
  })) ?? [];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(124,58,237,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <BarChart3 style={{ width: 18, height: 18, color: "#7c3aed" }} />
            </div>
            <h1 style={{ fontSize: 24, fontWeight: 800, color: "#0d1b2e", letterSpacing: "-0.5px" }}>Dashboard</h1>
          </div>
          <p style={{ fontSize: 14, color: "#64748b", lineHeight: 1.6, marginLeft: 46 }}>
            Prediction history and trends from the backend database.
          </p>
        </div>

        {/* Filters */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <label style={{ fontSize: 13, fontWeight: 500, color: "#64748b", whiteSpace: "nowrap" }}>Group</label>
          <div style={{ width: 220 }}>
            <Select value={groupFilter} onChange={e => setGroupFilter(e.target.value)}>
              <option value="">All groups</option>
              {groups.map(g => <option key={g.group_id} value={g.group_id}>{g.group_id}</option>)}
            </Select>
          </div>
          <Button variant="outline" size="sm" onClick={loadDashboard}>
            <RefreshCw style={{ width: 13, height: 13 }} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, padding: "14px 18px", fontSize: 14, color: "#991b1b" }}>
          Could not load dashboard data: {error}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && data && data.total_predictions === 0 && (
        <Card>
          <CardContent style={{ padding: 48, textAlign: "center" }}>
            <BarChart3 style={{ width: 40, height: 40, color: "#c7d2e0", margin: "0 auto 16px" }} />
            <div style={{ fontWeight: 600, fontSize: 16, color: "#374151", marginBottom: 8 }}>No predictions yet</div>
            <p style={{ fontSize: 14, color: "#64748b" }}>
              Run some single or batch predictions first, then come back here to explore the results.
            </p>
          </CardContent>
        </Card>
      )}

      {/* KPIs */}
      {data && data.total_predictions > 0 && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16 }}>
            <KPI icon={Activity}  label="Total Predictions"  value={data.total_predictions.toLocaleString()} color="#1a3560" />
            <KPI icon={Target}    label="Avg. Resistance"    value={data.avg_resistance != null ? `${data.avg_resistance.toFixed(2)} Ω` : "—"} color="#2563eb" />
            <KPI icon={Zap}       label="Avg. NC Correction" value={data.avg_nc != null ? `${data.avg_nc >= 0 ? "+" : ""}${data.avg_nc.toFixed(4)}` : "—"} color="#d97706" />
            <KPI icon={Layers}    label="Avg. Confidence"    value={data.avg_confidence != null ? `${(data.avg_confidence * 100).toFixed(1)}%` : "—"} color="#059669" />
          </div>

          {/* Histograms */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))", gap: 16 }}>

            <Card>
              <CardHeader><CardTitle>Resistance Distribution</CardTitle></CardHeader>
              <CardContent style={{ padding: "8px 16px 24px" }}>
                {resistanceHist.length === 0 ? (
                  <div style={{ height: 230, display: "flex", alignItems: "center", justifyContent: "center", color: "#94a3b8", fontSize: 13 }}>No data</div>
                ) : (
                  <ResponsiveContainer width="100%" height={230}>
                    <BarChart data={resistanceHist} margin={{ top: 8, right: 12, left: -8, bottom: 4 }}>
                      <CartesianGrid vertical={false} stroke="#f0f4f8" />
                      <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#94a3b8" }} />
                      <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} />
                      <Tooltip content={<ChartTooltip />} />
                      <Bar dataKey="count" name="Count" fill="#1a3560" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>NC Correction Distribution</CardTitle></CardHeader>
              <CardContent style={{ padding: "8px 16px 24px" }}>
                {ncHist.length === 0 ? (
                  <div style={{ height: 230, display: "flex", alignItems: "center", justifyContent: "center", color: "#94a3b8", fontSize: 13 }}>No data</div>
                ) : (
                  <ResponsiveContainer width="100%" height={230}>
                    <BarChart data={ncHist} margin={{ top: 8, right: 12, left: -8, bottom: 4 }}>
                      <CartesianGrid vertical={false} stroke="#f0f4f8" />
                      <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#94a3b8" }} />
                      <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} />
                      <Tooltip content={<ChartTooltip />} />
                      <Bar dataKey="count" name="Count" radius={[4, 4, 0, 0]}>
                        {ncHist.map((entry, i) => (
                          <Cell key={i} fill={entry.mid < 0 ? "#f87171" : "#34d399"} fillOpacity={0.85} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Per-group table + bar */}
          {perGroup.length > 0 && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))", gap: 16 }}>

              {/* Bar chart */}
              <Card>
                <CardHeader><CardTitle>Predictions by Group</CardTitle></CardHeader>
                <CardContent style={{ padding: "8px 16px 24px" }}>
                  <ResponsiveContainer width="100%" height={230}>
                    <BarChart data={perGroup} margin={{ top: 8, right: 12, left: -8, bottom: 40 }}>
                      <CartesianGrid vertical={false} stroke="#f0f4f8" />
                      <XAxis dataKey="type" tick={{ fontSize: 10, fill: "#94a3b8" }} angle={-30} textAnchor="end" interval={0} />
                      <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} />
                      <Tooltip content={<ChartTooltip />} />
                      <Bar dataKey="count" name="Predictions" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Group summary table */}
              <Card>
                <CardHeader><CardTitle>Group Summary</CardTitle></CardHeader>
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                    <thead>
                      <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                        {["Group ID", "Predictions", "Avg R (Ω)", "Avg NC"].map(h => (
                          <th key={h} style={{ padding: "11px 16px", textAlign: "left", fontWeight: 600, color: "#64748b", whiteSpace: "nowrap" }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {perGroup.map((g, i) => (
                        <tr key={g.full} style={{ borderTop: "1px solid #f0f4f8", background: i % 2 ? "#fafbfc" : "white" }}>
                          <td style={{ padding: "10px 16px", fontFamily: "ui-monospace, monospace", fontSize: 12, color: "#374151" }}>{g.full}</td>
                          <td style={{ padding: "10px 16px", fontFamily: "ui-monospace, monospace", color: "#1a3560", fontWeight: 600 }}>{g.count}</td>
                          <td style={{ padding: "10px 16px", fontFamily: "ui-monospace, monospace", color: "#374151" }}>{g.avgR ? g.avgR.toFixed(4) : "—"}</td>
                          <td style={{ padding: "10px 16px", fontFamily: "ui-monospace, monospace", color: g.avgNc >= 0 ? "#059669" : "#dc2626", fontWeight: 600 }}>
                            {g.avgNc != null ? `${g.avgNc >= 0 ? "+" : ""}${g.avgNc.toFixed(4)}` : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          )}
        </>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16 }}>
          {[1,2,3,4].map(i => (
            <Card key={i}>
              <CardContent style={{ padding: 24 }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: "#f0f4f8", marginBottom: 16 }} />
                <div style={{ width: "60%", height: 28, background: "#f0f4f8", borderRadius: 6, marginBottom: 10 }} />
                <div style={{ width: "80%", height: 14, background: "#f8fafc", borderRadius: 4 }} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
