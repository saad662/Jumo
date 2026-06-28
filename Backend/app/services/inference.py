import json
import logging
from dataclasses import dataclass
from decimal import Decimal
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.config import settings
from app.db.models import SensorGroup
from app.schemas.prediction import ConfidenceOut, PredictResponse

logger = logging.getLogger(__name__)

NC_LO, NC_HI = -5.0, 5.0


@dataclass
class NcCalibration:
    alpha: float
    beta: float
    invertible: bool


class InferenceService:
    def __init__(self) -> None:
        self._models: dict | None = None
        self._features_per_group: dict[str, list[str]] | None = None
        self._calibration: dict[str, NcCalibration] = {}
        self._loaded = False

    def _load_artifacts(self) -> None:
        if self._loaded or settings.inference_mode != "real":
            self._loaded = True
            return

        artifacts = Path(settings.artifacts_dir)
        joblib_path = artifacts / "drift_models.joblib"
        cal_path = artifacts / "nc_calibration.parquet"

        if joblib_path.exists():
            bundle = joblib.load(joblib_path)
            self._models = bundle.get("final_models", {})
            self._features_per_group = bundle.get("features_per_group", {})
            logger.info("Loaded %d group models from %s", len(self._models or {}), joblib_path)
        else:
            logger.warning("No drift_models.joblib at %s — falling back to mock logic", joblib_path)

        if cal_path.exists():
            cal_df = pd.read_parquet(cal_path)
            for _, row in cal_df.iterrows():
                mg = str(row.get("mg", row.get("group_id", "")))
                if not mg:
                    continue
                self._calibration[mg] = NcCalibration(
                    alpha=float(row.get("alpha", 0) or 0),
                    beta=float(row.get("beta", 0) or 0),
                    invertible=bool(row.get("invertible", False)),
                )

        self._loaded = True

    def _base_resistance(self, features: dict) -> float:
        for key in ("FINAL_R0", "INITIAL_R0", "final_r0", "initial_r0"):
            val = features.get(key)
            if val is not None:
                try:
                    v = float(val)
                    if v > 0:
                        return v
                except (TypeError, ValueError):
                    pass
        return 1000.0

    def _mock_predict(self, group: SensorGroup, features: dict) -> PredictResponse:
        base_r = self._base_resistance(features)
        warnings: list[str] = []

        if group.decision == "model":
            drift_pct = 0.03
            hist_nc = float(group.hist_nc) if group.hist_nc is not None else 0.0
            score = float(group.confidence_r2) if group.confidence_r2 is not None else 0.5
            resistance = base_r * (1 + drift_pct / 100)
            nc = hist_nc
            band = base_r * 0.004
            return PredictResponse(
                group_id=group.group_id,
                decision=group.decision,
                resistance=round(resistance, 4),
                nc=round(nc, 4),
                confidence=ConfidenceOut(score=round(score, 4), low=round(resistance - band, 4), high=round(resistance + band, 4)),
                predicted_drift_pct=drift_pct,
                warnings=warnings,
            )

        if group.decision == "constant_nc":
            nc = float(group.hist_nc) if group.hist_nc is not None else None
            resistance = base_r * 1.0003
            return PredictResponse(
                group_id=group.group_id,
                decision=group.decision,
                resistance=round(resistance, 4),
                nc=round(nc, 4) if nc is not None else None,
                confidence=ConfidenceOut(score=0.7, low=round(resistance * 0.996, 4), high=round(resistance * 1.004, 4)),
                predicted_drift_pct=0.03,
                warnings=["Using historical NC — model not trained for this group."],
            )

        nc = float(group.default_nc) if group.default_nc is not None else None
        if nc is None and group.hist_nc is not None:
            nc = float(group.hist_nc)
        warnings.append("Routed to operator — insufficient data or unstable NC line.")
        if group.default_nc is not None:
            warnings.append("Default NC is unverified.")
        return PredictResponse(
            group_id=group.group_id,
            decision=group.decision,
            resistance=round(base_r, 4),
            nc=round(nc, 4) if nc is not None else None,
            confidence=ConfidenceOut(score=0.3, low=None, high=None),
            predicted_drift_pct=None,
            warnings=warnings,
        )

    def _real_predict(self, group: SensorGroup, features: dict) -> PredictResponse:
        self._load_artifacts()
        base_r = self._base_resistance(features)
        warnings: list[str] = []
        mg = group.group_id

        if group.decision != "model" or not self._models or mg not in self._models:
            return self._mock_predict(group, features)

        model = self._models[mg]
        feat_cols = self._features_per_group.get(mg, list(features.keys()))
        row = {c: features.get(c, 0) for c in feat_cols}
        X = pd.DataFrame([row])[feat_cols]
        drift_pct = float(np.ravel(model.predict(X))[0])

        cal = self._calibration.get(mg)
        alpha = float(cal.alpha) if cal else 0.0
        beta = float(cal.beta) if cal and cal.beta else 1.0
        target_r = base_r

        if cal and cal.invertible and abs(beta) > 1e-6:
            try:
                target_final = target_r / (1 + drift_pct / 100)
                nc = (target_final - alpha) / beta
                nc = float(np.clip(nc, NC_LO, NC_HI))
            except Exception:
                nc = float(group.hist_nc or 0)
                warnings.append("NC inversion failed; using historical NC.")
        else:
            nc = float(group.hist_nc or 0)
            warnings.append("NC line not invertible; using historical NC.")

        resistance = base_r * (1 + drift_pct / 100)
        score = float(group.confidence_r2) if group.confidence_r2 is not None else 0.5
        band = abs(resistance * drift_pct / 100) + base_r * 0.002

        return PredictResponse(
            group_id=group.group_id,
            decision=group.decision,
            resistance=round(resistance, 4),
            nc=round(nc, 4),
            confidence=ConfidenceOut(
                score=round(score, 4),
                low=round(resistance - band, 4),
                high=round(resistance + band, 4),
            ),
            predicted_drift_pct=round(drift_pct, 4),
            warnings=warnings,
        )

    async def predict(self, db: AsyncSession, group_id: str, features: dict) -> PredictResponse:
        result = await db.execute(
            select(SensorGroup)
            .options(selectinload(SensorGroup.group_features))
            .where(SensorGroup.group_id == group_id)
        )
        group = result.scalar_one_or_none()
        if group is None:
            raise ValueError(f"Unknown group_id: {group_id}")

        missing = []
        for gf in group.group_features:
            if gf.is_required and gf.feature_name not in features:
                missing.append(gf.feature_name)
        if missing:
            raise ValueError(f"Missing required features: {', '.join(missing)}")

        merged = dict(features)
        for gf in group.group_features:
            if gf.feature_name not in merged and gf.default_value:
                try:
                    merged[gf.feature_name] = json.loads(gf.default_value)
                except json.JSONDecodeError:
                    merged[gf.feature_name] = gf.default_value

        if settings.inference_mode == "real":
            return self._real_predict(group, merged)
        return self._mock_predict(group, merged)


inference_service = InferenceService()
