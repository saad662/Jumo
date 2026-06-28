#!/usr/bin/env python3
"""Seed dev data: one model version + 3 sample sensor groups with features."""

import asyncio
import json
import sys
import uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.config import settings
from app.db.models import FeatureDefinition, GroupFeature, ModelVersion, SensorGroup

FEATURES = [
    ("INITIAL_R0", "Initial R0", "number", "basic", "Ω"),
    ("FINAL_R0", "Final R0", "number", "basic", "Ω"),
    ("TRIM_INTENSITY", "Trim intensity", "number", "basic", "%"),
    ("TOTAL_R0_SHIFT", "Total R0 shift", "number", "advanced", "Ω"),
    ("BULK_RESISTIVITY", "Bulk resistivity", "number", "advanced", None),
    ("FINAL_R0_FROM_N", "Final R0 from N measurement", "boolean", "advanced", None),
]

GROUPS = [
    {
        "group_id": "PCA 1.2005.10S",
        "sensor_type": "PCA",
        "decision": "model",
        "hist_nc": 0.12,
        "confidence_r2": 0.85,
        "invertible": True,
        "reason": "samples OK and NC line invertible",
        "key_fields": ["INITIAL_R0", "FINAL_R0", "TRIM_INTENSITY"],
        "required": ["INITIAL_R0", "FINAL_R0"],
    },
    {
        "group_id": "PCS 1.1503.10",
        "sensor_type": "PCS",
        "decision": "constant_nc",
        "hist_nc": 0.08,
        "confidence_r2": None,
        "invertible": False,
        "reason": "NC never varied; drift small",
        "key_fields": ["INITIAL_R0", "FINAL_R0"],
        "required": ["INITIAL_R0"],
    },
    {
        "group_id": "PCA 1.2005.1L",
        "sensor_type": "PCA",
        "decision": "operator",
        "hist_nc": None,
        "default_nc": 0.05,
        "confidence_r2": None,
        "invertible": False,
        "reason": "no Selektion data",
        "key_fields": ["INITIAL_R0"],
        "required": [],
    },
]


async def seed(session: AsyncSession) -> None:
    existing = await session.execute(select(ModelVersion).where(ModelVersion.version == "0.1.0-dev"))
    if existing.scalar_one_or_none():
        print("Dev seed already applied (model version 0.1.0-dev exists). Skipping.")
        return

    mv = ModelVersion(
        id=uuid.uuid4(),
        version="0.1.0-dev",
        artifact_path="artifacts/v0.1.0-dev",
        is_active=True,
        notes="Development seed data",
    )
    session.add(mv)
    await session.flush()

    for name, label, dtype, section, unit in FEATURES:
        session.add(
            FeatureDefinition(
                id=uuid.uuid4(),
                name=name,
                label=label,
                data_type=dtype,
                section=section,
                unit=unit,
            )
        )
    await session.flush()

    for i, g in enumerate(GROUPS):
        sg = SensorGroup(
            id=uuid.uuid4(),
            group_id=g["group_id"],
            sensor_type=g["sensor_type"],
            decision=g["decision"],
            hist_nc=g.get("hist_nc"),
            default_nc=g.get("default_nc"),
            confidence_r2=g.get("confidence_r2"),
            invertible=g.get("invertible", False),
            reason=g.get("reason"),
            model_version_id=mv.id,
        )
        session.add(sg)
        await session.flush()

        for j, (fname, _, _, _, _) in enumerate(FEATURES):
            session.add(
                GroupFeature(
                    id=uuid.uuid4(),
                    sensor_group_id=sg.id,
                    feature_name=fname,
                    is_required=fname in g.get("required", []),
                    is_key_field=fname in g.get("key_fields", []),
                    sort_order=j + 1,
                    default_value=json.dumps(1000.0) if fname == "INITIAL_R0" else None,
                )
            )

    await session.commit()
    print(f"Seeded model version 0.1.0-dev and {len(GROUPS)} sensor groups.")


async def main() -> None:
    engine = create_async_engine(settings.database_url, echo=False)
    factory = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    async with factory() as session:
        await seed(session)
    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())
