from sqlalchemy import select, func, and_
from sqlalchemy.orm import Session, joinedload

from app.models.device import Device
from app.models.vendor import Vendor, DeviceModel
from app.models.site import Site
from app.models.tag import Tag

ALLOWED_SORT = {"hostname", "mgmt_ip", "created_at", "maintenance_expiry"}


def search_devices(
    db: Session, *, hostname=None, mgmt_ip=None, vendor=None, model=None,
    site=None, os_version=None, tag=None, status=None,
    page=1, size=20, sort_by="hostname", order="asc",
):
    query = select(Device).options(
        joinedload(Device.vendor), joinedload(Device.device_model),
        joinedload(Device.site), joinedload(Device.rack), joinedload(Device.tags),
    )

    conditions = []
    if hostname:
        conditions.append(Device.hostname.ilike(f"%{hostname}%"))
    if mgmt_ip:
        conditions.append(Device.mgmt_ip == mgmt_ip)
    if os_version:
        conditions.append(Device.os_version.ilike(f"%{os_version}%"))
    if status:
        conditions.append(Device.status == status)
    if vendor:
        conditions.append(Device.vendor.has(Vendor.name.ilike(f"%{vendor}%")))
    if model:
        conditions.append(Device.device_model.has(DeviceModel.model_name.ilike(f"%{model}%")))
    if site:
        conditions.append(Device.site.has(Site.code.ilike(f"%{site}%")))
    if tag:
        conditions.append(Device.tags.any(Tag.name == tag))
    if conditions:
        query = query.where(and_(*conditions))

    sort_col = getattr(Device, sort_by if sort_by in ALLOWED_SORT else "hostname")
    query = query.order_by(sort_col.desc() if order == "desc" else sort_col.asc())

    count_query = select(func.count()).select_from(
        query.with_only_columns(Device.id).order_by(None).subquery()
    )
    total = db.scalar(count_query)

    items = db.execute(query.offset((page - 1) * size).limit(size)).unique().scalars().all()
    return items, total
