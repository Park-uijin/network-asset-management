from sqlalchemy import Column, String, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID

from app.db.base import Base, UUIDPKMixin


class TopologyLink(Base, UUIDPKMixin):
    __tablename__ = "topology_links"
    device_a_id = Column(UUID(as_uuid=True), ForeignKey("devices.id"), nullable=False)
    interface_a_id = Column(UUID(as_uuid=True), ForeignKey("interfaces.id"))
    device_b_id = Column(UUID(as_uuid=True), ForeignKey("devices.id"), nullable=False)
    interface_b_id = Column(UUID(as_uuid=True), ForeignKey("interfaces.id"))
    link_type = Column(String(20), nullable=False, default="ethernet")
    discovered_via = Column(String(10), nullable=False, default="manual")
    last_seen = Column(DateTime(timezone=True), nullable=False)

    __table_args__ = (
        UniqueConstraint("device_a_id", "interface_a_id", "device_b_id", "interface_b_id"),
    )
