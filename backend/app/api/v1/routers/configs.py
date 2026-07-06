from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.deps import get_current_user, require_role
from app.models.config_file import ConfigFile
from app.schemas.config import ConfigUpload, ConfigOut
from app.services import config_service as svc

router = APIRouter(tags=["configs"], dependencies=[Depends(get_current_user)])


@router.post("/devices/{device_id}/configs", response_model=ConfigOut, status_code=201,
             dependencies=[Depends(require_role("admin", "operator"))])
def upload_config(device_id: str, payload: ConfigUpload, db: Session = Depends(get_db)):
    record = svc.save_config(db, device_id, payload.config_type, payload.content, "manual_upload")
    if record is None:
        raise HTTPException(status_code=409, detail="이전 버전과 내용이 동일해 새 버전을 만들지 않았습니다")
    return record


@router.get("/devices/{device_id}/configs", response_model=list[ConfigOut])
def list_configs(device_id: str, db: Session = Depends(get_db)):
    return (
        db.query(ConfigFile).filter_by(device_id=device_id)
        .order_by(ConfigFile.config_type, ConfigFile.version_no.desc())
        .all()
    )


@router.get("/configs/diff")
def diff(base_id: str = Query(...), target_id: str = Query(...), db: Session = Depends(get_db)):
    base, target = db.get(ConfigFile, base_id), db.get(ConfigFile, target_id)
    if not base or not target:
        raise HTTPException(status_code=404, detail="비교할 버전을 찾을 수 없습니다")
    return {"lines": svc.diff_configs(base, target)}
