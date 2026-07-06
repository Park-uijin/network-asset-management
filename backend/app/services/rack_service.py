from sqlalchemy.orm import Session

from app.models.device import Device
from app.models.site import Rack


def get_elevation(db: Session, rack_id: str) -> dict:
    rack = db.get(Rack, rack_id)
    devices = db.query(Device).filter(Device.rack_id == rack_id).all()

    slots = [
        {
            "device_id": str(d.id), "hostname": d.hostname,
            "vendor": d.vendor.name if d.vendor else None,
            "position": d.rack_unit_position, "units": d.rack_units, "status": d.status,
        }
        for d in devices if d.rack_unit_position is not None
    ]

    return {
        "rack_id": str(rack.id), "name": rack.name, "unit_capacity": rack.unit_capacity,
        "slots": slots, "overlaps": _find_overlaps(slots),
    }


def _find_overlaps(slots: list[dict]) -> list[str]:
    occupied: dict[int, str] = {}
    warnings = []
    for slot in sorted(slots, key=lambda s: s["position"]):
        for u in range(slot["position"], slot["position"] + slot["units"]):
            if u in occupied:
                warnings.append(f"U{u}: {occupied[u]} / {slot['hostname']} 중복 배치")
            occupied[u] = slot["hostname"]
    return warnings
