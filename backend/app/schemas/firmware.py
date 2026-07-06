from pydantic import BaseModel


class DeviceModelUpdate(BaseModel):
    recommended_os_version: str


class NonCompliantDevice(BaseModel):
    hostname: str
    os_version: str | None


class FirmwareComplianceOut(BaseModel):
    model_id: str
    model_name: str
    recommended_os_version: str
    total_devices: int
    compliant_count: int
    non_compliant: list[NonCompliantDevice]
