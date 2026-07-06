from sqlalchemy import Column, String, SmallInteger, Text, ForeignKey, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID

from app.db.base import Base, UUIDPKMixin, TimestampMixin


class Site(Base, UUIDPKMixin, TimestampMixin):
    __tablename__ = "sites"

    code = Column(String(20), unique=True, nullable=False)
    name = Column(String(120), nullable=False)
    address = Column(Text)
    region = Column(String(60))


class Rack(Base, UUIDPKMixin):
    __tablename__ = "racks"

    site_id = Column(UUID(as_uuid=True), ForeignKey("sites.id"), nullable=False)
    name = Column(String(60), nullable=False)
    row_label = Column(String(20))
    unit_capacity = Column(SmallInteger, nullable=False, default=42)
    description = Column(Text)

    __table_args__ = (UniqueConstraint("site_id", "name"),)
