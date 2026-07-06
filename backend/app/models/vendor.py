from sqlalchemy import Column, String, Date, ForeignKey, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID

from app.db.base import Base, UUIDPKMixin


class Vendor(Base, UUIDPKMixin):
    __tablename__ = "vendors"
    name = Column(String(60), unique=True, nullable=False)


class DeviceModel(Base, UUIDPKMixin):
    __tablename__ = "device_models"
    vendor_id = Column(UUID(as_uuid=True), ForeignKey("vendors.id"), nullable=False)
    model_name = Column(String(80), nullable=False)
    eol_date = Column(Date)
    eos_date = Column(Date)
    recommended_os_version = Column(String(80))

    __table_args__ = (UniqueConstraint("vendor_id", "model_name"),)
