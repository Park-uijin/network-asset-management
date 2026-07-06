from sqlalchemy import Column, String, Boolean, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.db.base import Base, UUIDPKMixin, TimestampMixin


class Role(Base, UUIDPKMixin):
    __tablename__ = "roles"
    name = Column(String(20), unique=True, nullable=False)
    description = Column(String(200))


class User(Base, UUIDPKMixin, TimestampMixin):
    __tablename__ = "users"

    username = Column(String(60), unique=True, nullable=False)
    email = Column(String(120), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(120))
    role_id = Column(UUID(as_uuid=True), ForeignKey("roles.id"), nullable=False)
    is_active = Column(Boolean, nullable=False, default=True)

    role = relationship("Role")
