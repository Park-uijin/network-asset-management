from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.deps import get_current_user
from app.schemas.device import DeviceOut
from app.services import dashboard_service as svc

router = APIRouter(prefix="/dashboard", tags=["dashboard"], dependencies=[Depends(get_current_user)])


@router.get("/summary")
def summary(db: Session = Depends(get_db)):
    return svc.get_summary(db)


@router.get("/vendor-distribution")
def vendor_distribution(db: Session = Depends(get_db)):
    return svc.get_vendor_distribution(db)


@router.get("/site-distribution")
def site_distribution(db: Session = Depends(get_db)):
    return svc.get_site_distribution(db)


@router.get("/os-distribution")
def os_distribution(db: Session = Depends(get_db)):
    return svc.get_os_distribution(db)


@router.get("/eol-upcoming")
def eol_upcoming(within_days: int = Query(180, ge=1, le=1095), db: Session = Depends(get_db)):
    return svc.get_eol_upcoming(db, within_days)


@router.get("/maintenance-expiring")
def maintenance_expiring(within_days: int = Query(90, ge=1, le=365), db: Session = Depends(get_db)):
    return svc.get_maintenance_expiring(db, within_days)


@router.get("/recent-devices", response_model=list[DeviceOut])
def recent_devices(limit: int = Query(5, ge=1, le=20), db: Session = Depends(get_db)):
    return [DeviceOut.from_orm_device(d) for d in svc.get_recent_devices(db, limit)]
