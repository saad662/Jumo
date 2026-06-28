import json

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.db.models import GroupFeature, SensorGroup
from app.db.session import get_db
from app.schemas.schema import FieldSchema, GroupSchemaResponse

router = APIRouter()


@router.get("/schema", response_model=GroupSchemaResponse)
async def get_schema(
    group_id: str = Query(..., description="Sensor group id, e.g. PCA 1.2005.10S"),
    db: AsyncSession = Depends(get_db),
) -> GroupSchemaResponse:
    result = await db.execute(
        select(SensorGroup)
        .options(selectinload(SensorGroup.group_features).selectinload(GroupFeature.feature_definition))
        .where(SensorGroup.group_id == group_id)
    )
    group = result.scalar_one_or_none()
    if group is None:
        raise HTTPException(status_code=404, detail=f"Unknown group_id: {group_id}")

    fields: list[FieldSchema] = []
    for gf in sorted(group.group_features, key=lambda x: x.sort_order):
        fd = gf.feature_definition
        default_val = None
        if gf.default_value:
            try:
                default_val = json.loads(gf.default_value)
            except json.JSONDecodeError:
                default_val = gf.default_value
        fields.append(
            FieldSchema(
                name=gf.feature_name,
                label=fd.label if fd else gf.feature_name,
                data_type=fd.data_type if fd else "number",
                section=fd.section if fd else "advanced",
                unit=fd.unit if fd else None,
                is_required=gf.is_required,
                is_key_field=gf.is_key_field,
                default_value=default_val,
                sort_order=gf.sort_order,
            )
        )

    return GroupSchemaResponse(group_id=group.group_id, decision=group.decision, fields=fields)
