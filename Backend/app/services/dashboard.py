from datetime import datetime

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import Prediction, SensorGroup
from app.schemas.dashboard import DashboardSummaryResponse, GroupSummaryItem, HistogramBin


def _histogram(values: list[float], bins: int = 10) -> list[HistogramBin]:
    if not values:
        return []
    lo, hi = min(values), max(values)
    if lo == hi:
        return [HistogramBin(bin_start=lo, bin_end=hi, count=len(values))]
    width = (hi - lo) / bins
    counts = [0] * bins
    for v in values:
        idx = min(int((v - lo) / width), bins - 1)
        counts[idx] += 1
    return [
        HistogramBin(bin_start=round(lo + i * width, 4), bin_end=round(lo + (i + 1) * width, 4), count=counts[i])
        for i in range(bins)
        if counts[i] > 0
    ]


async def get_dashboard_summary(
    db: AsyncSession,
    group_id: str | None = None,
    from_dt: datetime | None = None,
    to_dt: datetime | None = None,
) -> DashboardSummaryResponse:
    q = select(Prediction).join(SensorGroup)
    if group_id:
        q = q.where(SensorGroup.group_id == group_id)
    if from_dt:
        q = q.where(Prediction.created_at >= from_dt)
    if to_dt:
        q = q.where(Prediction.created_at <= to_dt)

    result = await db.execute(q)
    rows = result.scalars().all()

    if not rows:
        return DashboardSummaryResponse(
            total_predictions=0,
            avg_resistance=None,
            avg_nc=None,
            avg_confidence=None,
            by_group=[],
            resistance_histogram=[],
            nc_histogram=[],
        )

    resistances = [float(r.resistance) for r in rows if r.resistance is not None]
    ncs = [float(r.nc) for r in rows if r.nc is not None]
    scores = [float(r.confidence_score) for r in rows if r.confidence_score is not None]

    by_group_q = (
        select(
            SensorGroup.group_id,
            func.count(Prediction.id),
            func.avg(Prediction.nc),
            func.avg(Prediction.resistance),
        )
        .join(Prediction, Prediction.sensor_group_id == SensorGroup.id)
    )
    if group_id:
        by_group_q = by_group_q.where(SensorGroup.group_id == group_id)
    if from_dt:
        by_group_q = by_group_q.where(Prediction.created_at >= from_dt)
    if to_dt:
        by_group_q = by_group_q.where(Prediction.created_at <= to_dt)
    by_group_q = by_group_q.group_by(SensorGroup.group_id)

    bg_result = await db.execute(by_group_q)
    by_group = [
        GroupSummaryItem(
            group_id=g,
            count=c,
            avg_nc=round(float(avg_nc), 4) if avg_nc is not None else None,
            avg_resistance=round(float(avg_r), 4) if avg_r is not None else None,
        )
        for g, c, avg_nc, avg_r in bg_result.all()
    ]

    return DashboardSummaryResponse(
        total_predictions=len(rows),
        avg_resistance=round(sum(resistances) / len(resistances), 4) if resistances else None,
        avg_nc=round(sum(ncs) / len(ncs), 4) if ncs else None,
        avg_confidence=round(sum(scores) / len(scores), 4) if scores else None,
        by_group=by_group,
        resistance_histogram=_histogram(resistances),
        nc_histogram=_histogram(ncs),
    )
