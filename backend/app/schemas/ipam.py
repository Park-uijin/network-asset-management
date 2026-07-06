from pydantic import BaseModel, IPvAnyAddress, IPvAnyNetwork


class SubnetCreate(BaseModel):
    site_id: str
    vlan_id: str | None = None
    network_cidr: IPvAnyNetwork
    gateway: IPvAnyAddress | None = None
    description: str | None = None


class SubnetOut(BaseModel):
    id: str
    subnet: str
    gateway: str | None
    description: str | None
    usable_hosts: int
    used: int
    utilization_pct: float


class IpAddressCreate(BaseModel):
    ip_address: IPvAnyAddress
    status: str = "used"
    device_id: str | None = None
    interface_id: str | None = None
    description: str | None = None


class IpAddressOut(BaseModel):
    id: str
    ip_address: str
    status: str
    device_id: str | None
    interface_id: str | None


class VlanCreate(BaseModel):
    site_id: str
    vlan_number: int
    name: str
    description: str | None = None


class VlanOut(VlanCreate):
    id: str
