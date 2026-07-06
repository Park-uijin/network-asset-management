from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.models.cable import Cable


def find_active_cable(db: Session, interface_id: str) -> Cable | None:
    return db.query(Cable).filter(
        or_(Cable.interface_a_id == interface_id, Cable.interface_b_id == interface_id),
        Cable.status == "connected",
    ).first()


def create_cable(db: Session, interface_a_id: str, interface_b_id: str, **fields) -> Cable:
    if interface_a_id == interface_b_id:
        raise ValueError("같은 인터페이스를 양쪽에 연결할 수 없습니다")

    for interface_id in (interface_a_id, interface_b_id):
        if find_active_cable(db, interface_id):
            raise ValueError(f"인터페이스 {interface_id}에는 이미 연결된 케이블이 있습니다")

    cable = Cable(interface_a_id=interface_a_id, interface_b_id=interface_b_id, **fields)
    db.add(cable)
    db.commit()
    db.refresh(cable)
    return cable


def disconnect_cable(db: Session, cable_id: str) -> Cable:
    cable = db.get(Cable, cable_id)
    cable.status = "decommissioned"
    db.commit()
    return cable
