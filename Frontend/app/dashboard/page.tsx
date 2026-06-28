"use client";
import { useState, useMemo } from "react";
import { mockDashboardData, SENSOR_TYPES } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, ReferenceLine, CartesianGrid, Cell, Legend,
} from "recharts";
import { BarChart3, Target, Zap, Layers, Activity } from "lucide-react";

const CONF_COLORS = ["#f87171", "#fbbf24", "#38bdf8", "#34d399"];

function KPI({ icon: Icon, label, value, color }: { icon: any; label: string; value: string; color: string }) {
  return (
    <Card>
      <CardContent style={{ padding: 24 }}>
        <div style={{ width: 40, height: 40, borderRadius: 12, background: color + "15", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
          <Icon style={{ width: 18, height: 18, color }} />
        </div>
        <div style={{ fontSize: 28, fontWeight: 800, color: "#0d1b2e", fontFamily: "ui-monospace, monospace", letterSpacing: "-0.5px", lineHeight: 1, marginBottom: 6 }}>{value}</div>
        <div style={{ fontSize: 13, color: "#64748b" }}>{label}</div>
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
        <div key={i} style={{ color: "#64748b", display: "flex", gap: 8 }}>
          <span style={{ color: p.fill || p.color || "#374151" }}>●</span>
          {p.name}: <span style={{ fontFamily: "ui-monospace, monospace", fontWeight: 600, color: "#0d1b2e" }}>
            {typeof p.value === "number" ? (Math.abs(p.value) >= 10 ? p.value.toFixed(1) : p.value.toFixed(3)) : p.value}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function DashboardPage() {
  const [sensorFilter, setSensorFilter] = useState("");
  const data = useMemo(() => mockDashboardData(sensorFilter || undefined), [sensorFilter]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>

      {/* Header */}
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(124,58,237,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <BarChart3 style={{ width: 18, height: 18, color: "#7c3aed" }} />
            </div>
            <h1 style={{ fontSize: 24, fontWeight: 800, color: "#0d1b2e", letterSpacing: "-0.5px" }}>Dashboard</h1>
          </div>
          {/* Filter */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: "#64748b", whiteSpace: "nowrap" }}>Sensor Type</label>
            <div style={{ width: 220 }}>
              <Select value={sensorFilter} onChange={e => setSensorFilter(e.target.value)}>
                <option value="">All types</option>
                {SENSOR_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </Select>
            </div>
          </div>
        </div>
        <p style={{ fontSize: 14, color: "#64748b", lineHeight: 1.6, marginLeft: 46 }}>
          Explore prediction distributions and per-sensor-type trends.
        </p>
      </div>

      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16 }}>
        <KPI icon={Activity} label="Total Records" value={data.kpis.total.toLocaleString()} color="#1a3560" />
        <KPI icon={Target} label="Avg. Resistance" value={`${data.kpis.avgResistance.toFixed(1)} Ω`} color="#2563eb" />
        <KPI icon={Zap} label="Avg. NC Correction" value={`${data.kpis.avgNc >= 0 ? "+" : ""}${data.kpis.avgNc.toFixed(2)}`} color="#d97706" />
        <KPI icon={Layers} label="Avg. Confidence" value={`${data.kpis.avgConfidence}%`} color="#059669" />
      </div>

      {/* Charts row 1 */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))", gap: 16 }}>

        <Card>
          <CardHeader><CardTitle>Resistance Distribution</CardTitle></CardHeader>
          <CardContent style={{ padding: "8px 16px 24px" }}>
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={data.resistanceHistogram} margin={{ top: 8, right: 12, left: -8, bottom: 4 }}>
                <CartesianGrid vertical={false} stroke="#f0f4f8" />
                <XAxis dataKey="x" tick={{ fontSize: 11, fill: "#94a3b8" }} tickFormatter={v => `${v}Ω`} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="count" name="Count" fill="#1a3560" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Predicted vs. Target Resistance</CardTitle></CardHeader>
          <CardContent style={{ padding: "8px 16px 24px" }}>
            <ResponsiveContainer width="100%" height={230}>
              <ScatterChart margin={{ top: 8, right: 12, left: -8, bottom: 4 }}>
                <CartesianGrid stroke="#f0f4f8" />
                <XAxis dataKey="target" name="Target (Ω)" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <YAxis dataKey="predicted" name="Predicted (Ω)" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <Tooltip content={<ChartTooltip />} />
                <Scatter data={data.scatter} fill="#0ea5e9" opacity={0.65} />
              </ScatterChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts row 2 */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))", gap: 16 }}>

        <Card>
          <CardHeader><CardTitle>NC Correction Distribution</CardTitle></CardHeader>
          <CardContent style={{ padding: "8px 16px 24px" }}>
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={data.ncHistogram} margin={{ top: 8, right: 12, left: -8, bottom: 4 }}>
                <CartesianGrid vertical={false} stroke="#f0f4f8" />
                <XAxis dataKey="x" tick={{ fontSize: 11, fill: "#94a3b8" }} tickFormatter={v => `${Number(v) > 0 ? "+" : ""}${v}`} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <Tooltip content={<ChartTooltip />} />
                <ReferenceLine x={0} stroke="#94a3b8" strokeDasharray="3 3" />
                <Bar dataKey="count" name="Count" radius={[4, 4, 0, 0]}>
                  {data.ncHistogram.map((entry, i) => (
                    <Cell key={i} fill={entry.x < 0 ? "#f87171" : "#34d399"} fillOpacity={0.85} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Confidence Level Overview</CardTitle></CardHeader>
          <CardContent style={{ padding: "8px 16px 24px" }}>
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={data.confBuckets} layout="vertical" margin={{ top: 8, right: 12, left: 8, bottom: 4 }}>
                <CartesianGrid horizontal={false} stroke="#f0f4f8" />
                <XAxis type="number" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <YAxis type="category" dataKey="label" tick={{ fontSize: 11, fill: "#64748b" }} width={110} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="count" name="Count" radius={[0, 4, 4, 0]}>
                  {data.confBuckets.map((_, i) => <Cell key={i} fill={CONF_COLORS[i]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Per-type chart */}
      <Card>
        <CardHeader><CardTitle>Avg. Resistance &amp; NC by Sensor Type</CardTitle></CardHeader>
        <CardContent style={{ padding: "8px 16px 24px" }}>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.perType} margin={{ top: 8, right: 12, left: -8, bottom: 50 }}>
              <CartesianGrid vertical={false} stroke="#f0f4f8" />
              <XAxis dataKey="type" tick={{ fontSize: 10, fill: "#94a3b8" }} angle={-35} textAnchor="end" interval={0} />
              <YAxis yAxisId="left" tick={{ fontSize: 11, fill: "#94a3b8" }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: "#94a3b8" }} />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 16 }} />
              <Bar yAxisId="left" dataKey="avgR" name="Avg Resistance (Ω)" fill="#1a3560" radius={[4, 4, 0, 0]} />
              <Bar yAxisId="right" dataKey="avgNc" name="Avg NC" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
