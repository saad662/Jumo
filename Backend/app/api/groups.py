from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import SensorGroup
from app.db.session import get_db
from app.schemas.health import GroupListItem

router = APIRouter()


@router.get("/groups", response_model=list[GroupListItem])
async def list_groups(db: AsyncSession = Depends(get_db)) -> list[GroupListItem]:
    result = await db.execute(select(SensorGroup).order_by(SensorGroup.group_id))
    groups = result.scalars().all()
    return [
        GroupListItem(group_id=g.group_id, sensor_type=g.sensor_type, decision=g.decision)
        for g in groups
    ]
