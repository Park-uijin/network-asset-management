from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.deps import get_current_user
from app.models.vendor import Vendor, DeviceModel
from app.models.site import Site, Rack

router = APIRouter(prefix="/meta", tags=["meta"], dependencies=[Depends(get_current_user)])


@router.get("/vendors")
def list_vendors(db: Session = Depends(get_db)):
    return [{"id": str(v.id), "name": v.name} for v in db.query(Vendor).order_by(Vendor.name).all()]


@router.get("/sites")
def list_sites(db: Session = Depends(get_db)):
    return [{"id": str(s.id), "code": s.code, "name": s.name} for s in db.query(Site).order_by(Site.code).all()]


@router.get("/device-models")
def list_device_models(vendor_id: str | None = None, db: Session = Depends(get_db)):
    query = db.query(DeviceModel)
    if vendor_id:
        query = query.filter(DeviceModel.vendor_id == vendor_id)
    return [{"id": str(m.id), "model_name": m.model_name} for m in query.all()]


@router.get("/racks")
def list_racks_meta(site_id: str | None = None, db: Session = Depends(get_db)):
    query = db.query(Rack)
    if site_id:
        query = query.filter(Rack.site_id == site_id)
    return [{"id": str(r.id), "name": r.name, "unit_capacity": r.unit_capacity} for r in query.all()]
