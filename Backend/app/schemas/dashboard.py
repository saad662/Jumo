from pydantic import BaseModel


class GroupSummaryItem(BaseModel):
    group_id: str
    count: int
    avg_nc: float | None
    avg_resistance: float | None


class HistogramBin(BaseModel):
    bin_start: float
    bin_end: float
    count: int


class DashboardSummaryResponse(BaseModel):
    total_predictions: int
    avg_resistance: float | None
    avg_nc: float | None
    avg_confidence: float | None
    by_group: list[GroupSummaryItem]
    resistance_histogram: list[HistogramBin]
    nc_histogram: list[HistogramBin]
