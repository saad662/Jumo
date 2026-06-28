#!/usr/bin/env python3
"""Upsert sensor groups and feature catalog from ML pipeline exports."""

import argparse
import asyncio
import json
import sys
import uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import pandas as pd
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.config import settings
from app.db.models import FeatureDefinition, GroupFeature, ModelVersion, SensorGroup

LABELS = {
    "INITIAL_R0": ("Initial R0", "basic", "Ω"),
    "FINAL_R0": ("Final R0", "basic", "Ω"),
    "TRIM_INTENSITY": ("Trim intensity", "basic", "%"),
    "TOTAL_R0_SHIFT": ("Total R0 shift", "advanced", "Ω"),
    "BULK_RESISTIVITY": ("Bulk resistivity", "advanced", None),
    "FINAL_R0_FROM_N": ("Final R0 from N", "boolean", "advanced", None),
}


def _label_for(name: str) -> tuple[str, str, str | None]:
    if name in LABELS:
        lbl, sec, unit = LABELS[name]
        return lbl, sec, unit
    return name.replace("_", " ").title(), "advanced", None


async def sync(
    group_decisions_path: Path,
    features_per_group_path: Path | None,
    model_version: str,
    artifact_path: str,
    notes: str | None,
) -> None:
    df = pd.read_parquet(group_decisions_path) if group_decisions_path.suffix == ".parquet" else pd.read_csv(group_decisions_path)
    features_map: dict[str, list[str]] = {}
    if features_per_group_path and features_per_group_path.exists():
        features_map = json.loads(features_per_group_path.read_text())

    engine = create_async_engine(settings.database_url, echo=False)
    factory = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    async with factory() as session:
        await session.execute(update(ModelVersion).values(is_active=False))

        mv_result = await session.execute(select(ModelVersion).where(ModelVersion.version == model_version))
        mv = mv_result.scalar_one_or_none()
        if mv is None:
            mv = ModelVersion(
                id=uuid.uuid4(),
                version=model_version,
                artifact_path=artifact_path,
                is_active=True,
                notes=notes,
            )
            session.add(mv)
        else:
            mv.artifact_path = artifact_path
            mv.is_active = True
            mv.notes = notes
        await session.flush()

        all_feature_names: set[str] = set()
        for feats in features_map.values():
            all_feature_names.update(feats)
        if not all_feature_names:
            all_feature_names = set(LABELS.keys())

        for fname in sorted(all_feature_names):
            fd_result = await session.execute(select(FeatureDefinition).where(FeatureDefinition.name == fname))
            if fd_result.scalar_one_or_none() is None:
                label, section, unit = _label_for(fname)
                dtype = "boolean" if fname == "FINAL_R0_FROM_N" else "number"
                session.add(
                    FeatureDefinition(
                        id=uuid.uuid4(),
                        name=fname,
                        label=label,
                        data_type=dtype,
                        section=section,
                        unit=unit,
                    )
                )
        await session.flush()

        for _, row in df.iterrows():
            mg = str(row.get("mg", row.get("group_id", "")))
            if not mg:
                continue
            decision = str(row.get("decision", "operator")).lower()
            sensor_type = mg.split()[0] if mg else "OTHER"

            sg_result = await session.execute(select(SensorGroup).where(SensorGroup.group_id == mg))
            sg = sg_result.scalar_one_or_none()
            if sg is None:
                sg = SensorGroup(id=uuid.uuid4(), group_id=mg, sensor_type=sensor_type, decision=decision)
                session.add(sg)
            sg.sensor_type = sensor_type
            sg.decision = decision
            sg.hist_nc = row.get("hist_NC") if pd.notna(row.get("hist_NC")) else None
            sg.default_nc = row.get("default_NC") if pd.notna(row.get("default_NC")) else None
            sg.confidence_r2 = row.get("confidence_R2") if pd.notna(row.get("confidence_R2", None)) else row.get("R2_fit")
            sg.invertible = bool(row.get("invertible", False))
            sg.reason = str(row.get("reason", "")) if pd.notna(row.get("reason", None)) else None
            sg.model_version_id = mv.id
            await session.flush()

            feats = features_map.get(mg, list(all_feature_names))
            existing_gf = await session.execute(select(GroupFeature).where(GroupFeature.sensor_group_id == sg.id))
            for old in existing_gf.scalars().all():
                await session.delete(old)
            await session.flush()

            for i, fname in enumerate(feats):
                label, section, _ = _label_for(fname)
                session.add(
                    GroupFeature(
                        id=uuid.uuid4(),
                        sensor_group_id=sg.id,
                        feature_name=fname,
                        is_required=fname in ("INITIAL_R0", "FINAL_R0"),
                        is_key_field=fname in ("INITIAL_R0", "FINAL_R0", "TRIM_INTENSITY"),
                        sort_order=i + 1,
                    )
                )

        await session.commit()
        print(f"Synced {len(df)} groups for model version {model_version}")

    await engine.dispose()


def main() -> None:
    parser = argparse.ArgumentParser(description="Sync ML metadata into PostgreSQL")
    parser.add_argument("--group-decisions", required=True, type=Path)
    parser.add_argument("--features-per-group", type=Path, default=None)
    parser.add_argument("--model-version", required=True)
    parser.add_argument("--artifact-path", required=True)
    parser.add_argument("--notes", default=None)
    args = parser.parse_args()
    asyncio.run(
        sync(
            args.group_decisions,
            args.features_per_group,
            args.model_version,
            args.artifact_path,
            args.notes,
        )
    )


if __name__ == "__main__":
    main()
