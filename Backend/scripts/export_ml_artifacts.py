#!/usr/bin/env python3
"""
Export ML pipeline outputs for the backend sync script.

Run from project root after data_pipeline.ipynb and modeling.ipynb:

  python app/backend/scripts/export_ml_artifacts.py \\
    --pipeline-pkl "Team Project/data/pipeline_output.pkl" \\
    --models-joblib "Team Project/data/drift_models.joblib" \\
    --out-dir app/backend/artifacts/v0.1.0
"""

import argparse
import json
import pickle
import shutil
from pathlib import Path

import joblib
import pandas as pd


def export(pipeline_pkl: Path, models_joblib: Path | None, out_dir: Path) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)

    with open(pipeline_pkl, "rb") as f:
        data = pickle.load(f)

    gd = data.get("group_decisions")
    if gd is not None:
        gd.to_parquet(out_dir / "group_decisions.parquet", index=False)
        print(f"Wrote group_decisions.parquet ({len(gd)} rows)")

    cal = data.get("nc_calibration")
    if cal is not None:
        cal.to_parquet(out_dir / "nc_calibration.parquet", index=False)
        print(f"Wrote nc_calibration.parquet ({len(cal)} rows)")

    features_per_group: dict[str, list[str]] = {}
    if models_joblib and models_joblib.exists():
        bundle = joblib.load(models_joblib)
        features_per_group = bundle.get("features_per_group", {})
        shutil.copy2(models_joblib, out_dir / "drift_models.joblib")
        print(f"Copied drift_models.joblib")
    elif "X" in data:
        print("Warning: no joblib; features_per_group left empty")

    (out_dir / "features_per_group.json").write_text(json.dumps(features_per_group, indent=2))
    print(f"Wrote features_per_group.json ({len(features_per_group)} groups)")
    print(f"Artifact bundle ready at {out_dir}")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--pipeline-pkl", type=Path, required=True)
    parser.add_argument("--models-joblib", type=Path, default=None)
    parser.add_argument("--out-dir", type=Path, required=True)
    args = parser.parse_args()
    export(args.pipeline_pkl, args.models_joblib, args.out_dir)


if __name__ == "__main__":
    main()
