// ─── lib/data.ts ──────────────────────────────────────────────────────────────
// Re-exports API types for backward compatibility with pages that import from here.
// Mock functions kept only as fallback stubs — not used when backend is live.

export type { GroupListItem, FieldSchema, GroupSchemaResponse, PredictResponse, BatchResultItem, BatchPredictResponse, DashboardSummaryResponse, ConfidenceOut } from "./api";

// Legacy BatchRow shape used by batch page table
export interface BatchRow {
  id: number;
  sensor_type: string;
  resistance: number | null;
  nc: number | null;
  confidence: { score: number; low: number | null; high: number | null };
  status: "ok" | "error";
  error?: string;
  warnings?: string[];
  decision?: string;
  predicted_drift_pct?: number | null;
}
