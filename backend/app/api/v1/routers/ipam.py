from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.deps import get_current_user, require_role
from app.models.ipam import IpSubnet, IpAddress
from app.schemas.ipam import SubnetCreate, SubnetOut, IpAddressCreate, IpAddressOut
from app.services import ipam_service as svc

router = APIRouter(prefix="/ipam", tags=["ipam"], dependencies=[Depends(get_current_user)])


def _to_subnet_out(db: Session, subnet: IpSubnet) -> SubnetOut:
    return SubnetOut(
        id=str(subnet.id), gateway=str(subnet.gateway) if subnet.gateway else None,
        description=subnet.description, **svc.subnet_utilization(db, subnet),
    )


@router.get("/subnets", response_model=list[SubnetOut])
def list_subnets(db: Session = Depends(get_db)):
    return [_to_subnet_out(db, s) for s in db.query(IpSubnet).all()]


@router.post("/subnets", response_model=SubnetOut, status_code=201,
             dependencies=[Depends(require_role("admin", "operator"))])
def create_subnet(payload: SubnetCreate, db: Session = Depends(get_db)):
    if db.query(IpSubnet).filter(IpSubnet.network_cidr == str(payload.network_cidr)).first():
        raise HTTPException(status_code=409, detail=f"이미 등록된 대역입니다: {payload.network_cidr}")
    data = payload.model_dump()
    data["network_cidr"] = str(payload.network_cidr)
    if payload.gateway:
        data["gateway"] = str(payload.gateway)
    subnet = IpSubnet(**data)
    db.add(subnet)
    db.commit()
    db.refresh(subnet)
    return _to_subnet_out(db, subnet)


@router.get("/subnets/{subnet_id}/addresses", response_model=list[IpAddressOut])
def list_addresses(subnet_id: str, db: Session = Depends(get_db)):
    rows = db.query(IpAddress).filter(IpAddress.subnet_id == subnet_id).all()
    return [
        IpAddressOut(
            id=str(r.id), ip_address=str(r.ip_address), status=r.status,
            device_id=str(r.device_id) if r.device_id else None,
            interface_id=str(r.interface_id) if r.interface_id else None,
        )
        for r in rows
    ]


@router.post("/addresses", response_model=IpAddressOut, status_code=201,
             dependencies=[Depends(require_role("admin", "operator"))])
def create_address(payload: IpAddressCreate, db: Session = Depends(get_db)):
    try:
        record = svc.register_ip(
            db, str(payload.ip_address), payload.status,
            payload.device_id, payload.interface_id, payload.description,
        )
    except ValueError as e:
        raise HTTPException(status_code=409, detail=str(e))
    return IpAddressOut(
        id=str(record.id), ip_address=str(record.ip_address), status=record.status,
        device_id=str(record.device_id) if record.device_id else None,
        interface_id=str(record.interface_id) if record.interface_id else None,
    )


@router.get("/check-duplicate")
def check_duplicate(ip: str = Query(...), db: Session = Depends(get_db)):
    return {"ip": ip, "duplicate": svc.is_ip_duplicate(db, ip)}
