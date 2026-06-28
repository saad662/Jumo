import io
from datetime import datetime, timezone
from uuid import UUID

import pandas as pd
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import BatchJob, BatchResult, ModelVersion, Prediction, SensorGroup
from app.db.session import get_db
from app.schemas.prediction import (
    BatchPredictResponse,
    BatchResultItem,
    ConfidenceOut,
    PredictResponse,
    SinglePredictRequest,
)
from app.services.inference import inference_service

router = APIRouter()


async def _active_model_version(db: AsyncSession) -> ModelVersion | None:
    result = await db.execute(select(ModelVersion).where(ModelVersion.is_active.is_(True)).limit(1))
    return result.scalar_one_or_none()


async def _persist_prediction(
    db: AsyncSession,
    group: SensorGroup,
    mv: ModelVersion | None,
    req_features: dict,
    resp: PredictResponse,
) -> None:
    pred = Prediction(
        sensor_group_id=group.id,
        model_version_id=mv.id if mv else None,
        input_json=req_features,
        resistance=resp.resistance,
        nc=resp.nc,
        confidence_score=resp.confidence.score,
        confidence_low=resp.confidence.low,
        confidence_high=resp.confidence.high,
        decision=resp.decision,
        predicted_drift_pct=resp.predicted_drift_pct,
        warnings_json=resp.warnings,
    )
    db.add(pred)
    await db.flush()


@router.post("/predict/single", response_model=PredictResponse)
async def predict_single(
    body: SinglePredictRequest,
    db: AsyncSession = Depends(get_db),
) -> PredictResponse:
    try:
        resp = await inference_service.predict(db, body.group_id, body.features)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e)) from e

    grp_result = await db.execute(select(SensorGroup).where(SensorGroup.group_id == body.group_id))
    group = grp_result.scalar_one()
    mv = await _active_model_version(db)
    await _persist_prediction(db, group, mv, body.features, resp)
    await db.commit()
    return resp


@router.post("/predict/batch", response_model=BatchPredictResponse)
async def predict_batch(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
) -> BatchPredictResponse:
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Upload must be a .csv file")

    content = await file.read()
    try:
        df = pd.read_csv(io.BytesIO(content))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid CSV: {e}") from e

    if "group_id" not in df.columns:
        raise HTTPException(status_code=422, detail="CSV must include a group_id column")

    mv = await _active_model_version(db)
    job = BatchJob(
        model_version_id=mv.id if mv else None,
        file_name=file.filename,
        status="running",
        total_rows=len(df),
    )
    db.add(job)
    await db.flush()

    results: list[BatchResultItem] = []
    success = failed = 0

    for idx, row in df.iterrows():
        group_id = str(row["group_id"]).strip()
        features = {
            c: (None if pd.isna(row[c]) else row[c])
            for c in df.columns
            if c != "group_id"
        }
        try:
            resp = await inference_service.predict(db, group_id, features)
            grp_result = await db.execute(select(SensorGroup).where(SensorGroup.group_id == group_id))
            group = grp_result.scalar_one_or_none()
            if group:
                await _persist_prediction(db, group, mv, features, resp)
            br = BatchResult(
                batch_job_id=job.id,
                row_index=int(idx),
                group_id=group_id,
                input_json=features,
                output_json=resp.model_dump(),
            )
            db.add(br)
            results.append(
                BatchResultItem(
                    row_index=int(idx),
                    group_id=group_id,
                    resistance=resp.resistance,
                    nc=resp.nc,
                    confidence=resp.confidence,
                    predicted_drift_pct=resp.predicted_drift_pct,
                    warnings=resp.warnings,
                )
            )
            success += 1
        except Exception as e:
            br = BatchResult(
                batch_job_id=job.id,
                row_index=int(idx),
                group_id=group_id,
                input_json=features,
                error=str(e),
            )
            db.add(br)
            results.append(BatchResultItem(row_index=int(idx), group_id=group_id, error=str(e)))
            failed += 1

    job.status = "done"
    job.success_rows = success
    job.failed_rows = failed
    job.completed_at = datetime.now(timezone.utc)
    await db.commit()

    return BatchPredictResponse(
        job_id=str(job.id),
        total_rows=len(df),
        success_rows=success,
        failed_rows=failed,
        results=results,
    )


@router.get("/predict/batch/{job_id}", response_model=BatchPredictResponse)
async def get_batch_job(job_id: UUID, db: AsyncSession = Depends(get_db)) -> BatchPredictResponse:
    job_result = await db.execute(select(BatchJob).where(BatchJob.id == job_id))
    job = job_result.scalar_one_or_none()
    if job is None:
        raise HTTPException(status_code=404, detail="Batch job not found")

    br_result = await db.execute(
        select(BatchResult).where(BatchResult.batch_job_id == job_id).order_by(BatchResult.row_index)
    )
    batch_rows = br_result.scalars().all()

    results: list[BatchResultItem] = []
    for br in batch_rows:
        if br.error:
            results.append(BatchResultItem(row_index=br.row_index, group_id=br.group_id, error=br.error))
        elif br.output_json:
            out = br.output_json
            conf = out.get("confidence", {})
            results.append(
                BatchResultItem(
                    row_index=br.row_index,
                    group_id=br.group_id,
                    resistance=out.get("resistance"),
                    nc=out.get("nc"),
                    confidence=ConfidenceOut(**conf) if conf else None,
                    predicted_drift_pct=out.get("predicted_drift_pct"),
                    warnings=out.get("warnings", []),
                )
            )

    return BatchPredictResponse(
        job_id=str(job.id),
        total_rows=job.total_rows,
        success_rows=job.success_rows,
        failed_rows=job.failed_rows,
        results=results,
    )
