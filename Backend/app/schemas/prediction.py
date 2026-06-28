from pydantic import BaseModel, Field


class ConfidenceOut(BaseModel):
    score: float
    low: float | None = None
    high: float | None = None


class SinglePredictRequest(BaseModel):
    group_id: str
    features: dict[str, float | str | bool | int | None] = Field(default_factory=dict)


class PredictResponse(BaseModel):
    group_id: str
    decision: str
    resistance: float | None
    nc: float | None
    confidence: ConfidenceOut
    predicted_drift_pct: float | None = None
    warnings: list[str] = Field(default_factory=list)


class BatchResultItem(BaseModel):
    row_index: int
    group_id: str | None
    resistance: float | None = None
    nc: float | None = None
    confidence: ConfidenceOut | None = None
    predicted_drift_pct: float | None = None
    warnings: list[str] = Field(default_factory=list)
    error: str | None = None


class BatchPredictResponse(BaseModel):
    job_id: str
    total_rows: int
    success_rows: int
    failed_rows: int
    results: list[BatchResultItem]
