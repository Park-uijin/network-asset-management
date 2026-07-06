from sqlalchemy import Column, String, Integer, Text, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID

from app.db.base import Base, UUIDPKMixin


class ConfigFile(Base, UUIDPKMixin):
    __tablename__ = "config_files"
    device_id = Column(UUID(as_uuid=True), ForeignKey("devices.id"), nullable=False)
    config_type = Column(String(10), nullable=False)
    version_no = Column(Integer, nullable=False)
    content = Column(Text, nullable=False)
    content_hash = Column(String(64), nullable=False)
    file_size = Column(Integer, nullable=False)
    source = Column(String(20), nullable=False, default="manual_upload")
    uploaded_at = Column(DateTime(timezone=True), nullable=False)

    __table_args__ = (UniqueConstraint("device_id", "config_type", "version_no"),)
