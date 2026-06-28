"""initial schema

Revision ID: 001
Revises:
Create Date: 2026-06-27
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "model_versions",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("version", sa.String(32), nullable=False, unique=True),
        sa.Column("artifact_path", sa.String(512), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default="false"),
        sa.Column("notes", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )

    op.create_table(
        "sensor_groups",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("group_id", sa.String(64), nullable=False, unique=True),
        sa.Column("sensor_type", sa.String(16), nullable=False),
        sa.Column("decision", sa.String(16), nullable=False),
        sa.Column("hist_nc", sa.Numeric(10, 4), nullable=True),
        sa.Column("default_nc", sa.Numeric(10, 4), nullable=True),
        sa.Column("confidence_r2", sa.Numeric(6, 4), nullable=True),
        sa.Column("invertible", sa.Boolean(), nullable=False, server_default="false"),
        sa.Column("reason", sa.Text(), nullable=True),
        sa.Column("model_version_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("model_versions.id"), nullable=True),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.create_index("ix_sensor_groups_decision", "sensor_groups", ["decision"])
    op.create_index("ix_sensor_groups_sensor_type", "sensor_groups", ["sensor_type"])

    op.create_table(
        "feature_definitions",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("name", sa.String(128), nullable=False, unique=True),
        sa.Column("label", sa.String(256), nullable=False),
        sa.Column("data_type", sa.String(16), nullable=False),
        sa.Column("section", sa.String(16), nullable=False),
        sa.Column("unit", sa.String(32), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )

    op.create_table(
        "group_features",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("sensor_group_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("sensor_groups.id"), nullable=False),
        sa.Column("feature_name", sa.String(128), sa.ForeignKey("feature_definitions.name"), nullable=False),
        sa.Column("is_required", sa.Boolean(), nullable=False, server_default="false"),
        sa.Column("is_key_field", sa.Boolean(), nullable=False, server_default="false"),
        sa.Column("default_value", sa.Text(), nullable=True),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.UniqueConstraint("sensor_group_id", "feature_name", name="uq_group_feature"),
    )

    op.create_table(
        "predictions",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("sensor_group_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("sensor_groups.id"), nullable=False),
        sa.Column("model_version_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("model_versions.id"), nullable=True),
        sa.Column("input_json", postgresql.JSONB(), nullable=False),
        sa.Column("resistance", sa.Numeric(12, 4), nullable=True),
        sa.Column("nc", sa.Numeric(10, 4), nullable=True),
        sa.Column("confidence_score", sa.Numeric(6, 4), nullable=True),
        sa.Column("confidence_low", sa.Numeric(12, 4), nullable=True),
        sa.Column("confidence_high", sa.Numeric(12, 4), nullable=True),
        sa.Column("decision", sa.String(16), nullable=False),
        sa.Column("predicted_drift_pct", sa.Numeric(8, 4), nullable=True),
        sa.Column("warnings_json", postgresql.JSONB(), nullable=False, server_default=sa.text("'[]'::jsonb")),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.create_index("ix_predictions_created_at", "predictions", ["created_at"])
    op.create_index("ix_predictions_sensor_group_id", "predictions", ["sensor_group_id"])

    op.create_table(
        "batch_jobs",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("model_version_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("model_versions.id"), nullable=True),
        sa.Column("file_name", sa.String(256), nullable=False),
        sa.Column("status", sa.String(16), nullable=False, server_default="pending"),
        sa.Column("total_rows", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("success_rows", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("failed_rows", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("error_message", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
    )

    op.create_table(
        "batch_results",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("batch_job_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("batch_jobs.id"), nullable=False),
        sa.Column("row_index", sa.Integer(), nullable=False),
        sa.Column("group_id", sa.String(64), nullable=True),
        sa.Column("input_json", postgresql.JSONB(), nullable=True),
        sa.Column("output_json", postgresql.JSONB(), nullable=True),
        sa.Column("error", sa.Text(), nullable=True),
        sa.UniqueConstraint("batch_job_id", "row_index", name="uq_batch_result_row"),
    )
    op.create_index("ix_batch_results_batch_job_id", "batch_results", ["batch_job_id"])


def downgrade() -> None:
    op.drop_table("batch_results")
    op.drop_table("batch_jobs")
    op.drop_table("predictions")
    op.drop_table("group_features")
    op.drop_table("feature_definitions")
    op.drop_table("sensor_groups")
    op.drop_table("model_versions")
