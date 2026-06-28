# JUMO Laser Trimming API — FE Handoff

Base URL: `http://localhost:8000/api`

Interactive docs: `http://localhost:8000/docs`

## Endpoints

### GET /health

```json
{
  "status": "ok",
  "model_version": "0.1.0-dev",
  "active_groups": 3,
  "inference_mode": "mock"
}
```

### GET /groups

Returns sensor groups for the dropdown.

```json
[
  { "group_id": "PCA 1.2005.10S", "sensor_type": "PCA", "decision": "model" }
]
```

### GET /schema?group_id={group_id}

Dynamic form fields for the selected group.

```json
{
  "group_id": "PCA 1.2005.10S",
  "decision": "model",
  "fields": [
    {
      "name": "INITIAL_R0",
      "label": "Initial R0",
      "data_type": "number",
      "section": "basic",
      "unit": "Ω",
      "is_required": true,
      "is_key_field": true,
      "default_value": 1000.0,
      "sort_order": 1
    }
  ]
}
```

- `section`: `basic` (show by default) or `advanced` (collapsible)
- `data_type`: `number`, `string`, or `boolean`

### POST /predict/single

Request:

```json
{
  "group_id": "PCA 1.2005.10S",
  "features": {
    "INITIAL_R0": 1000.12,
    "FINAL_R0": 1000.05,
    "TRIM_INTENSITY": 0.02
  }
}
```

Response:

```json
{
  "group_id": "PCA 1.2005.10S",
  "decision": "model",
  "resistance": 1000.3501,
  "nc": 0.12,
  "confidence": { "score": 0.85, "low": 996.3487, "high": 1004.3515 },
  "predicted_drift_pct": 0.03,
  "warnings": []
}
```

Errors: `404` unknown group, `422` missing required features.

### POST /predict/batch

`multipart/form-data` with field `file` (CSV).

CSV must include `group_id` column plus feature columns.

Response:

```json
{
  "job_id": "uuid",
  "total_rows": 2,
  "success_rows": 2,
  "failed_rows": 0,
  "results": [
    {
      "row_index": 0,
      "group_id": "PCA 1.2005.10S",
      "resistance": 1000.35,
      "nc": 0.12,
      "confidence": { "score": 0.85, "low": 996.35, "high": 1004.35 },
      "predicted_drift_pct": 0.03,
      "warnings": [],
      "error": null
    }
  ]
}
```

### GET /predict/batch/{job_id}

Same response shape as batch POST.

### GET /dashboard/summary

Query params: `group_id` (optional), `from`, `to` (ISO datetimes, optional).

```json
{
  "total_predictions": 10,
  "avg_resistance": 1000.2,
  "avg_nc": 0.12,
  "avg_confidence": 0.75,
  "by_group": [
    { "group_id": "PCA 1.2005.10S", "count": 10, "avg_nc": 0.12, "avg_resistance": 1000.2 }
  ],
  "resistance_histogram": [{ "bin_start": 998.0, "bin_end": 1002.0, "count": 5 }],
  "nc_histogram": [{ "bin_start": 0.1, "bin_end": 0.15, "count": 8 }]
}
```

## Routing decisions (UI banners)

| `decision` | Meaning |
|------------|---------|
| `model` | ML prediction + NC inversion |
| `constant_nc` | Return historical NC; show info banner |
| `operator` | Human decision; low confidence; optional unverified NC |

## CORS

Backend allows origins from `CORS_ORIGINS` env (default `http://localhost:3000`).

## Local dev seed groups

After `python scripts/seed_dev_data.py`:

- `PCA 1.2005.10S` — model
- `PCS 1.1503.10` — constant_nc
- `PCA 1.2005.1L` — operator
