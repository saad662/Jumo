import json
import uuid

import pytest
from httpx import AsyncClient

from app.db.models import FeatureDefinition, GroupFeature, ModelVersion, SensorGroup


@pytest.fixture
async def seeded_groups(db_session):
    mv = ModelVersion(
        id=uuid.uuid4(),
        version="test-0.1",
        artifact_path="artifacts/test",
        is_active=True,
    )
    db_session.add(mv)
    await db_session.flush()

    fd = FeatureDefinition(
        id=uuid.uuid4(),
        name="INITIAL_R0",
        label="Initial R0",
        data_type="number",
        section="basic",
        unit="Ω",
    )
    db_session.add(fd)
    await db_session.flush()

    sg = SensorGroup(
        id=uuid.uuid4(),
        group_id="PCA 1.2005.10S",
        sensor_type="PCA",
        decision="model",
        hist_nc=0.12,
        confidence_r2=0.9,
        invertible=True,
        model_version_id=mv.id,
    )
    db_session.add(sg)
    await db_session.flush()

    db_session.add(
        GroupFeature(
            id=uuid.uuid4(),
            sensor_group_id=sg.id,
            feature_name="INITIAL_R0",
            is_required=True,
            is_key_field=True,
            sort_order=1,
        )
    )
    await db_session.commit()
    return sg


@pytest.mark.asyncio
async def test_health(client: AsyncClient):
    r = await client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


@pytest.mark.asyncio
async def test_groups_empty(client: AsyncClient):
    r = await client.get("/api/groups")
    assert r.status_code == 200
    assert r.json() == []


@pytest.mark.asyncio
async def test_schema_and_predict(client: AsyncClient, seeded_groups):
    r = await client.get("/api/schema", params={"group_id": "PCA 1.2005.10S"})
    assert r.status_code == 200
    body = r.json()
    assert body["decision"] == "model"
    assert len(body["fields"]) >= 1

    r = await client.post(
        "/api/predict/single",
        json={"group_id": "PCA 1.2005.10S", "features": {"INITIAL_R0": 1000.0}},
    )
    assert r.status_code == 200
    out = r.json()
    assert out["group_id"] == "PCA 1.2005.10S"
    assert out["resistance"] is not None
    assert out["nc"] is not None
    assert "score" in out["confidence"]


@pytest.mark.asyncio
async def test_predict_missing_required(client: AsyncClient, seeded_groups):
    r = await client.post(
        "/api/predict/single",
        json={"group_id": "PCA 1.2005.10S", "features": {}},
    )
    assert r.status_code == 422


@pytest.mark.asyncio
async def test_dashboard_summary(client: AsyncClient, seeded_groups):
    await client.post(
        "/api/predict/single",
        json={"group_id": "PCA 1.2005.10S", "features": {"INITIAL_R0": 1000.0}},
    )
    r = await client.get("/api/dashboard/summary")
    assert r.status_code == 200
    assert r.json()["total_predictions"] >= 1
