from sqlalchemy import Column, String, Table, ForeignKey
from sqlalchemy.dialects.postgresql import UUID

from app.db.base import Base, UUIDPKMixin

device_tags = Table(
    "device_tags",
    Base.metadata,
    Column("device_id", UUID(as_uuid=True), ForeignKey("devices.id"), primary_key=True),
    Column("tag_id", UUID(as_uuid=True), ForeignKey("tags.id"), primary_key=True),
)


class Tag(Base, UUIDPKMixin):
    __tablename__ = "tags"
    name = Column(String(40), unique=True, nullable=False)
    color = Column(String(20), default="teal")
