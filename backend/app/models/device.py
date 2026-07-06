from sqlalchemy import Column, String, SmallInteger, Date, Text, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, INET
from sqlalchemy.orm import relationship

from app.db.base import Base, UUIDPKMixin, TimestampMixin
from app.models.tag import device_tags


class Device(Base, UUIDPKMixin, TimestampMixin):
    __tablename__ = "devices"

    hostname = Column(String(255), nullable=False, unique=True)
    mgmt_ip = Column(INET, nullable=False, unique=True)
    loopback_ip = Column(INET)
    os_version = Column(String(80))
    device_type = Column(String(30), nullable=False, default="switch")

    vendor_id = Column(UUID(as_uuid=True), ForeignKey("vendors.id"), nullable=False)
    device_model_id = Column(UUID(as_uuid=True), ForeignKey("device_models.id"))
    site_id = Column(UUID(as_uuid=True), ForeignKey("sites.id"), nullable=False)
    rack_id = Column(UUID(as_uuid=True), ForeignKey("racks.id"))
    rack_unit_position = Column(SmallInteger)
    rack_units = Column(SmallInteger, nullable=False, default=1)

    serial_number = Column(String(120), unique=True)
    purchase_date = Column(Date)
    maintenance_expiry = Column(Date)
    status = Column(String(20), nullable=False, default="active")
    notes = Column(Text)

    vendor = relationship("Vendor")
    device_model = relationship("DeviceModel")
    site = relationship("Site")
    rack = relationship("Rack")
    tags = relationship("Tag", secondary=device_tags)
