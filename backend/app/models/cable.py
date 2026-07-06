from sqlalchemy import Column, String, Float, Text, DateTime, ForeignKey, CheckConstraint
from sqlalchemy.dialects.postgresql import UUID

from app.db.base import Base, UUIDPKMixin

CABLE_TYPES = (
    "cat5e", "cat6", "cat6a", "cat7",
    "multimode-fiber", "singlemode-fiber",
    "dac-passive", "dac-active", "console",
)


class Cable(Base, UUIDPKMixin):
    __tablename__ = "cables"
    interface_a_id = Column(UUID(as_uuid=True), ForeignKey("interfaces.id"), nullable=False)
    interface_b_id = Column(UUID(as_uuid=True), ForeignKey("interfaces.id"), nullable=False)
    cable_type = Column(String(20), nullable=False)
    status = Column(String(20), nullable=False, default="connected")
    color = Column(String(20))
    length_m = Column(Float)
    label = Column(String(60))
    installed_at = Column(DateTime(timezone=True))
    notes = Column(Text)

    __table_args__ = (
        CheckConstraint("interface_a_id <> interface_b_id", name="ck_cable_distinct_interfaces"),
    )
