# ML → Backend export

After running `data_pipeline.ipynb` and `modeling.ipynb`, export artifacts for the API.

## Option A — Python script (recommended)

From project root:

```bash
python app/backend/scripts/export_ml_artifacts.py \
  --pipeline-pkl "Team Project/data/pipeline_output.pkl" \
  --models-joblib "Team Project/data/drift_models.joblib" \
  --out-dir app/backend/artifacts/v0.1.0
```

Then sync into PostgreSQL:

```bash
cd app/backend
python scripts/sync_ml_metadata.py \
  --group-decisions artifacts/v0.1.0/group_decisions.parquet \
  --features-per-group artifacts/v0.1.0/features_per_group.json \
  --model-version 0.1.0 \
  --artifact-path artifacts/v0.1.0
```

Set `INFERENCE_MODE=real` and `ARTIFACTS_DIR=./artifacts/v0.1.0` in `.env`.

## Option B — Notebook cell (add to modeling.ipynb save section)

```python
import json, pickle, shutil
from pathlib import Path

OUT = Path("../../app/backend/artifacts/v0.1.0")
OUT.mkdir(parents=True, exist_ok=True)

with open(Path(BASE) / "data" / "pipeline_output.pkl", "rb") as f:
    pipeline = pickle.load(f)

pipeline["group_decisions"].to_parquet(OUT / "group_decisions.parquet", index=False)
pipeline["nc_calibration"].to_parquet(OUT / "nc_calibration.parquet", index=False)

bundle = joblib.load(Path(BASE) / "data" / "drift_models.joblib")
(OUT / "features_per_group.json").write_text(json.dumps(bundle["features_per_group"], indent=2))
shutil.copy2(Path(BASE) / "data" / "drift_models.joblib", OUT / "drift_models.joblib")
print("Exported to", OUT.resolve())
```

## Real inference

When `INFERENCE_MODE=real`, the API loads:

- `drift_models.joblib` — per-group sklearn models + `features_per_group`
- `nc_calibration.parquet` — alpha/beta per group for NC inversion

Groups with `decision != model` still use routing logic (historical NC / operator).
