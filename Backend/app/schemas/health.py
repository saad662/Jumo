from pydantic import BaseModel


class HealthResponse(BaseModel):
    status: str
    model_version: str | None
    active_groups: int
    inference_mode: str


class GroupListItem(BaseModel):
    group_id: str
    sensor_type: str
    decision: str
