from datetime import date
from pydantic import BaseModel, IPvAnyAddress


class DeviceCreate(BaseModel):
    hostname: str
    mgmt_ip: IPvAnyAddress
    loopback_ip: IPvAnyAddress | None = None
    os_version: str | None = None
    device_type: str = "switch"
    vendor_id: str
    device_model_id: str | None = None
    site_id: str
    rack_id: str | None = None
    rack_unit_position: int | None = None
    rack_units: int = 1
    serial_number: str | None = None
    purchase_date: date | None = None
    maintenance_expiry: date | None = None
    notes: str | None = None
    tag_names: list[str] = []


class DeviceUpdate(BaseModel):
    hostname: str | None = None
    os_version: str | None = None
    status: str | None = None
    rack_id: str | None = None
    rack_unit_position: int | None = None
    rack_units: int | None = None
    maintenance_expiry: date | None = None
    notes: str | None = None
    tag_names: list[str] | None = None


class DeviceOut(BaseModel):
    id: str
    hostname: str
    mgmt_ip: str
    loopback_ip: str | None
    os_version: str | None
    device_type: str
    status: str
    vendor: str | None
    vendor_id: str
    model: str | None
    site: str
    site_id: str
    rack: str | None
    rack_unit_position: int | None
    rack_units: int
    maintenance_expiry: date | None
    tags: list[str]

    @classmethod
    def from_orm_device(cls, d):
        return cls(
            id=str(d.id), hostname=d.hostname, mgmt_ip=str(d.mgmt_ip),
            loopback_ip=str(d.loopback_ip) if d.loopback_ip else None,
            os_version=d.os_version, device_type=d.device_type, status=d.status,
            vendor=d.vendor.name if d.vendor else None, vendor_id=str(d.vendor_id),
            model=d.device_model.model_name if d.device_model else None,
            site=d.site.code, site_id=str(d.site_id),
            rack=d.rack.name if d.rack else None,
            rack_unit_position=d.rack_unit_position, rack_units=d.rack_units,
            maintenance_expiry=d.maintenance_expiry,
            tags=[t.name for t in d.tags],
        )


class DeviceListResponse(BaseModel):
    items: list[DeviceOut]
    total: int
    page: int
    size: int
    pages: int
