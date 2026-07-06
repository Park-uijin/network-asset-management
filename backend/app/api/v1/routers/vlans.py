from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.deps import get_current_user, require_role
from app.models.ipam import Vlan
from app.schemas.ipam import VlanCreate, VlanOut

router = APIRouter(prefix="/vlans", tags=["vlans"], dependencies=[Depends(get_current_user)])


@router.get("", response_model=list[VlanOut])
def list_vlans(site_id: str | None = None, db: Session = Depends(get_db)):
    query = db.query(Vlan)
    if site_id:
        query = query.filter(Vlan.site_id == site_id)
    rows = query.order_by(Vlan.vlan_number).all()
    return [
        VlanOut(id=str(v.id), site_id=str(v.site_id), vlan_number=v.vlan_number,
                name=v.name, description=v.description)
        for v in rows
    ]


@router.post("", response_model=VlanOut, status_code=201,
             dependencies=[Depends(require_role("admin", "operator"))])
def create_vlan(payload: VlanCreate, db: Session = Depends(get_db)):
    exists = db.query(Vlan).filter(
        Vlan.site_id == payload.site_id, Vlan.vlan_number == payload.vlan_number
    ).first()
    if exists:
        raise HTTPException(status_code=409, detail=f"해당 사이트에 이미 VLAN {payload.vlan_number}가 있습니다")
    vlan = Vlan(**payload.model_dump())
    db.add(vlan)
    db.commit()
    db.refresh(vlan)
    return VlanOut(id=str(vlan.id), site_id=str(vlan.site_id), vlan_number=vlan.vlan_number,
                    name=vlan.name, description=vlan.description)
