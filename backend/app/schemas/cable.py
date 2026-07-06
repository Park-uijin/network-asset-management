from pydantic import BaseModel


class CableCreate(BaseModel):
    interface_a_id: str
    interface_b_id: str
    cable_type: str
    color: str | None = None
    length_m: float | None = None
    label: str | None = None


class CableOut(BaseModel):
    id: str
    device_a_id: str
    interface_a: str
    device_b_id: str
    interface_b: str
    cable_type: str
    status: str
    color: str | None
    length_m: float | None
    label: str | None
