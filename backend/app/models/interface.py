from sqlalchemy import Column, String, Integer, ForeignKey, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID

from app.db.base import Base, UUIDPKMixin


class Interface(Base, UUIDPKMixin):
    __tablename__ = "interfaces"
    device_id = Column(UUID(as_uuid=True), ForeignKey("devices.id"), nullable=False)
    name = Column(String(60), nullable=False)
    if_type = Column(String(30))
    speed_mbps = Column(Integer)
    mac_address = Column(String(17))
    admin_status = Column(String(10), nullable=False, default="up")
    oper_status = Column(String(10), nullable=False, default="down")
    vlan_id = Column(UUID(as_uuid=True), ForeignKey("vlans.id"))
    description = Column(String(200))

    __table_args__ = (UniqueConstraint("device_id", "name"),)
