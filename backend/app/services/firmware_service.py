from sqlalchemy.orm import Session

from app.models.vendor import DeviceModel
from app.models.device import Device


def get_compliance(db: Session) -> list[dict]:
    models = db.query(DeviceModel).filter(DeviceModel.recommended_os_version.isnot(None)).all()

    results = []
    for model in models:
        devices = db.query(Device).filter(
            Device.device_model_id == model.id, Device.status == "active",
        ).all()
        non_compliant = [
            {"hostname": d.hostname, "os_version": d.os_version}
            for d in devices if d.os_version != model.recommended_os_version
        ]
        results.append({
            "model_id": str(model.id), "model_name": model.model_name,
            "recommended_os_version": model.recommended_os_version,
            "total_devices": len(devices),
            "compliant_count": len(devices) - len(non_compliant),
            "non_compliant": non_compliant,
        })
    return results
