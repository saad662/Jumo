from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.db.models import ModelVersion, SensorGroup
from app.db.session import get_db
from app.schemas.health import HealthResponse

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
async def health(db: AsyncSession = Depends(get_db)) -> HealthResponse:
    mv_result = await db.execute(select(ModelVersion).where(ModelVersion.is_active.is_(True)).limit(1))
    active_mv = mv_result.scalar_one_or_none()

    count_result = await db.execute(select(func.count()).select_from(SensorGroup))
    active_groups = count_result.scalar() or 0

    return HealthResponse(
        status="ok",
        model_version=active_mv.version if active_mv else None,
        active_groups=active_groups,
        inference_mode=settings.inference_mode,
    )
