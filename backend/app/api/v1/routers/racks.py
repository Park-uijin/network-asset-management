from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.deps import get_current_user
from app.models.site import Rack
from app.services import rack_service as svc

router = APIRouter(prefix="/racks", tags=["racks"], dependencies=[Depends(get_current_user)])


@router.get("")
def list_racks(site_id: str | None = None, db: Session = Depends(get_db)):
    query = db.query(Rack)
    if site_id:
        query = query.filter(Rack.site_id == site_id)
    return [
        {"id": str(r.id), "name": r.name, "site_id": str(r.site_id), "unit_capacity": r.unit_capacity}
        for r in query.all()
    ]


@router.get("/{rack_id}/elevation")
def elevation(rack_id: str, db: Session = Depends(get_db)):
    rack = db.get(Rack, rack_id)
    if not rack:
        raise HTTPException(status_code=404, detail="랙을 찾을 수 없습니다")
    return svc.get_elevation(db, rack_id)
