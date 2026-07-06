from sqlalchemy import Column, String, Text, Integer, ForeignKey, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID, CIDR, INET
from sqlalchemy.orm import relationship

from app.db.base import Base, UUIDPKMixin


class Vlan(Base, UUIDPKMixin):
    __tablename__ = "vlans"
    site_id = Column(UUID(as_uuid=True), ForeignKey("sites.id"), nullable=False)
    vlan_number = Column(Integer, nullable=False)
    name = Column(String(80), nullable=False)
    description = Column(Text)

    __table_args__ = (UniqueConstraint("site_id", "vlan_number"),)


class IpSubnet(Base, UUIDPKMixin):
    __tablename__ = "ip_subnets"
    site_id = Column(UUID(as_uuid=True), ForeignKey("sites.id"), nullable=False)
    vlan_id = Column(UUID(as_uuid=True), ForeignKey("vlans.id"))
    network_cidr = Column(CIDR, nullable=False, unique=True)
    gateway = Column(INET)
    description = Column(Text)

    vlan = relationship("Vlan")


class IpAddress(Base, UUIDPKMixin):
    __tablename__ = "ip_addresses"
    subnet_id = Column(UUID(as_uuid=True), ForeignKey("ip_subnets.id"), nullable=False)
    ip_address = Column(INET, nullable=False, unique=True)
    status = Column(String(12), nullable=False, default="free")
    device_id = Column(UUID(as_uuid=True), ForeignKey("devices.id"))
    interface_id = Column(UUID(as_uuid=True), ForeignKey("interfaces.id"))
    description = Column(Text)
