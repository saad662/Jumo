from pydantic import BaseModel


class FieldSchema(BaseModel):
    name: str
    label: str
    data_type: str
    section: str
    unit: str | None = None
    is_required: bool = False
    is_key_field: bool = False
    default_value: str | float | bool | None = None
    sort_order: int = 0


class GroupSchemaResponse(BaseModel):
    group_id: str
    decision: str
    fields: list[FieldSchema]
