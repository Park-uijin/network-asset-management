from pydantic import BaseModel


class TopologyLinkCreate(BaseModel):
    device_a_id: str
    interface_a_id: str | None = None
    device_b_id: str
    interface_b_id: str | None = None
    link_type: str = "ethernet"
