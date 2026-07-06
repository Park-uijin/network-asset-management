from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.deps import get_current_user, require_role
from app.models.vendor import DeviceModel
from app.schemas.firmware import DeviceModelUpdate, FirmwareComplianceOut
from app.services import firmware_service as svc

router = APIRouter(prefix="/firmware", tags=["firmware"], dependencies=[Depends(get_current_user)])


@router.get("/compliance", response_model=list[FirmwareComplianceOut])
def compliance(db: Session = Depends(get_db)):
    return svc.get_compliance(db)


@router.put("/device-models/{model_id}", dependencies=[Depends(require_role("admin"))])
def set_recommended_version(model_id: str, payload: DeviceModelUpdate, db: Session = Depends(get_db)):
    model = db.get(DeviceModel, model_id)
    if not model:
        raise HTTPException(status_code=404, detail="장비 모델을 찾을 수 없습니다")
    model.recommended_os_version = payload.recommended_os_version
    db.commit()
    return {"model_id": model_id, "recommended_os_version": payload.recommended_os_version}
