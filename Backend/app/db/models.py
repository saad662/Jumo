import uuid
from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class ModelVersion(Base):
    __tablename__ = "model_versions"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    version: Mapped[str] = mapped_column(String(32), unique=True, nullable=False)
    artifact_path: Mapped[str] = mapped_column(String(512), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    sensor_groups: Mapped[list["SensorGroup"]] = relationship(back_populates="model_version")
    predictions: Mapped[list["Prediction"]] = relationship(back_populates="model_version")
    batch_jobs: Mapped[list["BatchJob"]] = relationship(back_populates="model_version")


class SensorGroup(Base):
    __tablename__ = "sensor_groups"
    __table_args__ = (Index("ix_sensor_groups_decision", "decision"), Index("ix_sensor_groups_sensor_type", "sensor_type"))

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    group_id: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    sensor_type: Mapped[str] = mapped_column(String(16), nullable=False)
    decision: Mapped[str] = mapped_column(String(16), nullable=False)
    hist_nc: Mapped[Decimal | None] = mapped_column(Numeric(10, 4), nullable=True)
    default_nc: Mapped[Decimal | None] = mapped_column(Numeric(10, 4), nullable=True)
    confidence_r2: Mapped[Decimal | None] = mapped_column(Numeric(6, 4), nullable=True)
    invertible: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    reason: Mapped[str | None] = mapped_column(Text, nullable=True)
    model_version_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("model_versions.id"), nullable=True
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    model_version: Mapped["ModelVersion | None"] = relationship(back_populates="sensor_groups")
    group_features: Mapped[list["GroupFeature"]] = relationship(back_populates="sensor_group", cascade="all, delete-orphan")
    predictions: Mapped[list["Prediction"]] = relationship(back_populates="sensor_group")


class FeatureDefinition(Base):
    __tablename__ = "feature_definitions"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(128), unique=True, nullable=False)
    label: Mapped[str] = mapped_column(String(256), nullable=False)
    data_type: Mapped[str] = mapped_column(String(16), nullable=False)
    section: Mapped[str] = mapped_column(String(16), nullable=False)
    unit: Mapped[str | None] = mapped_column(String(32), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    group_features: Mapped[list["GroupFeature"]] = relationship(back_populates="feature_definition")


class GroupFeature(Base):
    __tablename__ = "group_features"
    __table_args__ = (UniqueConstraint("sensor_group_id", "feature_name", name="uq_group_feature"),)

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    sensor_group_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("sensor_groups.id"), nullable=False)
    feature_name: Mapped[str] = mapped_column(String(128), ForeignKey("feature_definitions.name"), nullable=False)
    is_required: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_key_field: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    default_value: Mapped[str | None] = mapped_column(Text, nullable=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    sensor_group: Mapped["SensorGroup"] = relationship(back_populates="group_features")
    feature_definition: Mapped["FeatureDefinition"] = relationship(back_populates="group_features")


class Prediction(Base):
    __tablename__ = "predictions"
    __table_args__ = (
        Index("ix_predictions_created_at", "created_at"),
        Index("ix_predictions_sensor_group_id", "sensor_group_id"),
    )

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    sensor_group_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("sensor_groups.id"), nullable=False)
    model_version_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("model_versions.id"), nullable=True
    )
    input_json: Mapped[dict] = mapped_column(JSONB, nullable=False)
    resistance: Mapped[Decimal | None] = mapped_column(Numeric(12, 4), nullable=True)
    nc: Mapped[Decimal | None] = mapped_column(Numeric(10, 4), nullable=True)
    confidence_score: Mapped[Decimal | None] = mapped_column(Numeric(6, 4), nullable=True)
    confidence_low: Mapped[Decimal | None] = mapped_column(Numeric(12, 4), nullable=True)
    confidence_high: Mapped[Decimal | None] = mapped_column(Numeric(12, 4), nullable=True)
    decision: Mapped[str] = mapped_column(String(16), nullable=False)
    predicted_drift_pct: Mapped[Decimal | None] = mapped_column(Numeric(8, 4), nullable=True)
    warnings_json: Mapped[list] = mapped_column(JSONB, server_default="[]", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    sensor_group: Mapped["SensorGroup"] = relationship(back_populates="predictions")
    model_version: Mapped["ModelVersion | None"] = relationship(back_populates="predictions")


class BatchJob(Base):
    __tablename__ = "batch_jobs"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    model_version_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("model_versions.id"), nullable=True
    )
    file_name: Mapped[str] = mapped_column(String(256), nullable=False)
    status: Mapped[str] = mapped_column(String(16), nullable=False, default="pending")
    total_rows: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    success_rows: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    failed_rows: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    model_version: Mapped["ModelVersion | None"] = relationship(back_populates="batch_jobs")
    results: Mapped[list["BatchResult"]] = relationship(back_populates="batch_job", cascade="all, delete-orphan")


class BatchResult(Base):
    __tablename__ = "batch_results"
    __table_args__ = (
        UniqueConstraint("batch_job_id", "row_index", name="uq_batch_result_row"),
        Index("ix_batch_results_batch_job_id", "batch_job_id"),
    )

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    batch_job_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("batch_jobs.id"), nullable=False)
    row_index: Mapped[int] = mapped_column(Integer, nullable=False)
    group_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    input_json: Mapped[dict | None] = mapped_column(JSONB, nullable=True)
    output_json: Mapped[dict | None] = mapped_column(JSONB, nullable=True)
    error: Mapped[str | None] = mapped_column(Text, nullable=True)

    batch_job: Mapped["BatchJob"] = relationship(back_populates="results")
