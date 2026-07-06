from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.deps import get_current_user, require_role
from app.models.device import Device
from app.models.tag import Tag
from app.schemas.device import DeviceCreate, DeviceUpdate, DeviceOut, DeviceListResponse
from app.services.device_search import search_devices

router = APIRouter(prefix="/devices", tags=["devices"])


def _resolve_tags(db: Session, names: list[str]) -> list[Tag]:
    tags = []
    for name in names:
        tag = db.query(Tag).filter(Tag.name == name).first()
        if not tag:
            tag = Tag(name=name)
            db.add(tag)
            db.flush()
        tags.append(tag)
    return tags


@router.get("", response_model=DeviceListResponse)
def list_devices(
    hostname: str | None = None, mgmt_ip: str | None = None, vendor: str | None = None,
    model: str | None = None, site: str | None = None, os_version: str | None = None,
    tag: str | None = None, status: str | None = None,
    page: int = Query(1, ge=1), size: int = Query(20, ge=1, le=200),
    sort_by: str = "hostname", order: str = "asc",
    db: Session = Depends(get_db), _user=Depends(get_current_user),
):
    items, total = search_devices(
        db, hostname=hostname, mgmt_ip=mgmt_ip, vendor=vendor, model=model,
        site=site, os_version=os_version, tag=tag, status=status,
        page=page, size=size, sort_by=sort_by, order=order,
    )
    return DeviceListResponse(
        items=[DeviceOut.from_orm_device(d) for d in items],
        total=total, page=page, size=size, pages=max((total + size - 1) // size, 1),
    )


@router.post("", response_model=DeviceOut, status_code=201,
             dependencies=[Depends(require_role("admin", "operator"))])
def create_device(payload: DeviceCreate, db: Session = Depends(get_db)):
    if db.query(Device).filter(Device.mgmt_ip == str(payload.mgmt_ip)).first():
        raise HTTPException(status_code=409, detail=f"이미 등록된 관리 IP입니다: {payload.mgmt_ip}")
    if db.query(Device).filter(Device.hostname == payload.hostname).first():
        raise HTTPException(status_code=409, detail=f"이미 등록된 hostname입니다: {payload.hostname}")

    data = payload.model_dump(exclude={"tag_names"})
    data["mgmt_ip"] = str(payload.mgmt_ip)
    if payload.loopback_ip:
        data["loopback_ip"] = str(payload.loopback_ip)
    device = Device(**data)
    device.tags = _resolve_tags(db, payload.tag_names)
    db.add(device)
    db.commit()
    db.refresh(device)
    return DeviceOut.from_orm_device(device)


@router.get("/{device_id}", response_model=DeviceOut)
def get_device(device_id: str, db: Session = Depends(get_db), _user=Depends(get_current_user)):
    device = db.get(Device, device_id)
    if not device:
        raise HTTPException(status_code=404, detail="장비를 찾을 수 없습니다")
    return DeviceOut.from_orm_device(device)


@router.put("/{device_id}", response_model=DeviceOut,
            dependencies=[Depends(require_role("admin", "operator"))])
def update_device(device_id: str, payload: DeviceUpdate, db: Session = Depends(get_db)):
    device = db.get(Device, device_id)
    if not device:
        raise HTTPException(status_code=404, detail="장비를 찾을 수 없습니다")

    data = payload.model_dump(exclude_unset=True, exclude={"tag_names"})
    for field, value in data.items():
        setattr(device, field, value)
    if payload.tag_names is not None:
        device.tags = _resolve_tags(db, payload.tag_names)

    db.commit()
    db.refresh(device)
    return DeviceOut.from_orm_device(device)


@router.delete("/{device_id}", status_code=204,
               dependencies=[Depends(require_role("admin"))])
def decommission_device(device_id: str, db: Session = Depends(get_db)):
    device = db.get(Device, device_id)
    if not device:
        raise HTTPException(status_code=404, detail="장비를 찾을 수 없습니다")
    device.status = "decommissioned"
    db.commit()
