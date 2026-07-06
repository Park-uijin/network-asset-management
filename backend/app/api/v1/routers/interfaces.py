from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.deps import get_current_user, require_role
from app.models.interface import Interface
from app.schemas.interface import InterfaceCreate, InterfaceOut

router = APIRouter(prefix="/devices/{device_id}/interfaces", tags=["interfaces"],
                    dependencies=[Depends(get_current_user)])


def _to_out(i: Interface) -> InterfaceOut:
    return InterfaceOut(
        id=str(i.id), device_id=str(i.device_id), name=i.name, if_type=i.if_type,
        speed_mbps=i.speed_mbps, mac_address=i.mac_address,
        admin_status=i.admin_status, oper_status=i.oper_status,
        vlan_id=str(i.vlan_id) if i.vlan_id else None, description=i.description,
    )


@router.get("", response_model=list[InterfaceOut])
def list_interfaces(device_id: str, db: Session = Depends(get_db)):
    rows = db.query(Interface).filter(Interface.device_id == device_id).order_by(Interface.name).all()
    return [_to_out(i) for i in rows]


@router.post("", response_model=InterfaceOut, status_code=201,
             dependencies=[Depends(require_role("admin", "operator"))])
def create_interface(device_id: str, payload: InterfaceCreate, db: Session = Depends(get_db)):
    if db.query(Interface).filter(Interface.device_id == device_id, Interface.name == payload.name).first():
        raise HTTPException(status_code=409, detail=f"이미 존재하는 인터페이스입니다: {payload.name}")
    interface = Interface(device_id=device_id, **payload.model_dump())
    db.add(interface)
    db.commit()
    db.refresh(interface)
    return _to_out(interface)
