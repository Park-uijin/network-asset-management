from datetime import date, timedelta
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.device import Device
from app.models.vendor import Vendor, DeviceModel
from app.models.site import Site


def get_summary(db: Session) -> dict:
    total = db.scalar(select(func.count()).select_from(Device))
    rows = db.execute(select(Device.status, func.count()).group_by(Device.status)).all()
    by_status = {"active": 0, "maintenance": 0, "decommissioned": 0}
    by_status.update({s: c for s, c in rows})
    return {
        "total_devices": total or 0,
        "by_status": by_status,
        "total_sites": db.scalar(select(func.count()).select_from(Site)) or 0,
        "total_vendors": db.scalar(select(func.count()).select_from(Vendor)) or 0,
    }


def get_vendor_distribution(db: Session) -> list[dict]:
    rows = db.execute(
        select(Vendor.name, func.count(Device.id))
        .join(Device, Device.vendor_id == Vendor.id)
        .group_by(Vendor.name)
        .order_by(func.count(Device.id).desc())
    ).all()
    return [{"vendor": name, "count": count} for name, count in rows]


def get_site_distribution(db: Session) -> list[dict]:
    rows = db.execute(
        select(Site.code, func.count(Device.id))
        .join(Device, Device.site_id == Site.id)
        .group_by(Site.code)
        .order_by(func.count(Device.id).desc())
    ).all()
    return [{"site": code, "count": count} for code, count in rows]


def get_os_distribution(db: Session) -> list[dict]:
    rows = db.execute(
        select(Device.os_version, func.count(Device.id))
        .where(Device.os_version.is_not(None))
        .group_by(Device.os_version)
        .order_by(func.count(Device.id).desc())
    ).all()
    return [{"os_version": v, "count": c} for v, c in rows]


def get_eol_upcoming(db: Session, within_days: int = 180) -> list[dict]:
    threshold = date.today() + timedelta(days=within_days)
    rows = db.execute(
        select(Device.hostname, DeviceModel.model_name, DeviceModel.eol_date)
        .join(DeviceModel, Device.device_model_id == DeviceModel.id)
        .where(DeviceModel.eol_date.is_not(None), DeviceModel.eol_date <= threshold)
        .order_by(DeviceModel.eol_date.asc())
    ).all()
    today = date.today()
    return [
        {"hostname": h, "model": m, "eol_date": str(e), "days_remaining": (e - today).days}
        for h, m, e in rows
    ]


def get_maintenance_expiring(db: Session, within_days: int = 90) -> list[dict]:
    threshold = date.today() + timedelta(days=within_days)
    rows = db.execute(
        select(Device.hostname, Device.maintenance_expiry)
        .where(Device.maintenance_expiry.is_not(None), Device.maintenance_expiry <= threshold)
        .order_by(Device.maintenance_expiry.asc())
    ).all()
    today = date.today()
    return [
        {"hostname": h, "maintenance_expiry": str(exp), "days_remaining": (exp - today).days}
        for h, exp in rows
    ]


def get_recent_devices(db: Session, limit: int = 5):
    return db.execute(
        select(Device).order_by(Device.created_at.desc()).limit(limit)
    ).scalars().all()
