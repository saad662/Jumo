// ─── API client for JUMO Laser Trimming Backend ───────────────────────────────
// Base URL — update when deployed
const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...init?.headers },
    ...init,
  });
  if (!res.ok) {
    const detail = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(detail?.detail ?? `API error ${res.status}`);
  }
  return res.json() as Promise<T>;
}

// ─── Types (mirror backend Pydantic schemas) ──────────────────────────────────

export interface GroupListItem {
  group_id: string;
  sensor_type: string;
  decision: "model" | "constant_nc" | "operator";
}

export interface FieldSchema {
  name: string;
  label: string;
  data_type: "number" | "string" | "boolean";
  section: "basic" | "advanced";
  unit: string | null;
  is_required: boolean;
  is_key_field: boolean;
  default_value: number | string | boolean | null;
  sort_order: number;
}

export interface GroupSchemaResponse {
  group_id: string;
  decision: string;
  fields: FieldSchema[];
}

export interface ConfidenceOut {
  score: number;
  low: number | null;
  high: number | null;
}

export interface PredictResponse {
  group_id: string;
  decision: "model" | "constant_nc" | "operator";
  resistance: number | null;
  nc: number | null;
  confidence: ConfidenceOut;
  predicted_drift_pct: number | null;
  warnings: string[];
}

export interface BatchResultItem {
  row_index: number;
  group_id: string | null;
  resistance: number | null;
  nc: number | null;
  confidence: ConfidenceOut | null;
  predicted_drift_pct: number | null;
  warnings: string[];
  error: string | null;
}

export interface BatchPredictResponse {
  job_id: string;
  total_rows: number;
  success_rows: number;
  failed_rows: number;
  results: BatchResultItem[];
}

export interface HistogramBin {
  bin_start: number;
  bin_end: number;
  count: number;
}

export interface GroupSummaryItem {
  group_id: string;
  count: number;
  avg_nc: number | null;
  avg_resistance: number | null;
}

export interface DashboardSummaryResponse {
  total_predictions: number;
  avg_resistance: number | null;
  avg_nc: number | null;
  avg_confidence: number | null;
  by_group: GroupSummaryItem[];
  resistance_histogram: HistogramBin[];
  nc_histogram: HistogramBin[];
}

export interface HealthResponse {
  status: string;
  model_version: string | null;
  active_groups: number;
  inference_mode: string;
}

// ─── API calls ────────────────────────────────────────────────────────────────

export const api = {
  health: () =>
    apiFetch<HealthResponse>("/health"),

  groups: () =>
    apiFetch<GroupListItem[]>("/groups"),

  schema: (group_id: string) =>
    apiFetch<GroupSchemaResponse>(`/schema?group_id=${encodeURIComponent(group_id)}`),

  predictSingle: (group_id: string, features: Record<string, unknown>) =>
    apiFetch<PredictResponse>("/predict/single", {
      method: "POST",
      body: JSON.stringify({ group_id, features }),
    }),

  predictBatch: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return fetch(`${BASE}/predict/batch`, { method: "POST", body: form })
      .then(async (res) => {
        if (!res.ok) {
          const detail = await res.json().catch(() => ({ detail: res.statusText }));
          throw new Error(detail?.detail ?? `API error ${res.status}`);
        }
        return res.json() as Promise<BatchPredictResponse>;
      });
  },

  dashboard: (params?: { group_id?: string; from?: string; to?: string }) => {
    const q = new URLSearchParams();
    if (params?.group_id) q.set("group_id", params.group_id);
    if (params?.from) q.set("from", params.from);
    if (params?.to) q.set("to", params.to);
    const qs = q.toString();
    return apiFetch<DashboardSummaryResponse>(`/dashboard/summary${qs ? `?${qs}` : ""}`);
  },
};
