from pydantic import BaseModel


class InterfaceCreate(BaseModel):
    name: str
    if_type: str | None = None
    speed_mbps: int | None = None
    mac_address: str | None = None
    admin_status: str = "up"
    oper_status: str = "down"
    vlan_id: str | None = None
    description: str | None = None


class InterfaceOut(InterfaceCreate):
    id: str
    device_id: str
