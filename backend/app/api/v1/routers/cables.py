from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.deps import get_current_user, require_role
from app.models.cable import Cable
from app.models.interface import Interface
from app.schemas.cable import CableCreate, CableOut
from app.services import cable_service as svc

router = APIRouter(prefix="/cables", tags=["cables"], dependencies=[Depends(get_current_user)])


def _to_out(db: Session, cable: Cable) -> CableOut:
    if_a = db.get(Interface, cable.interface_a_id)
    if_b = db.get(Interface, cable.interface_b_id)
    return CableOut(
        id=str(cable.id),
        device_a_id=str(if_a.device_id), interface_a=if_a.name,
        device_b_id=str(if_b.device_id), interface_b=if_b.name,
        cable_type=cable.cable_type, status=cable.status,
        color=cable.color, length_m=cable.length_m, label=cable.label,
    )


@router.get("", response_model=list[CableOut])
def list_cables(device_id: str | None = None, status: str | None = None, db: Session = Depends(get_db)):
    query = db.query(Cable)
    if status:
        query = query.filter(Cable.status == status)
    results = [_to_out(db, c) for c in query.all()]
    if device_id:
        results = [c for c in results if device_id in (c.device_a_id, c.device_b_id)]
    return results


@router.post("", response_model=CableOut, status_code=201,
             dependencies=[Depends(require_role("admin", "operator"))])
def create_cable(payload: CableCreate, db: Session = Depends(get_db)):
    try:
        cable = svc.create_cable(
            db, payload.interface_a_id, payload.interface_b_id,
            cable_type=payload.cable_type, color=payload.color,
            length_m=payload.length_m, label=payload.label,
        )
    except ValueError as e:
        raise HTTPException(status_code=409, detail=str(e))
    return _to_out(db, cable)


@router.delete("/{cable_id}", dependencies=[Depends(require_role("admin", "operator"))])
def disconnect(cable_id: str, db: Session = Depends(get_db)):
    if not db.get(Cable, cable_id):
        raise HTTPException(status_code=404, detail="케이블을 찾을 수 없습니다")
    svc.disconnect_cable(db, cable_id)
    return {"status": "decommissioned"}
