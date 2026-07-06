from sqlalchemy.orm import Session

from app.models.device import Device
from app.models.topology import TopologyLink


def get_graph(db: Session, site_id: str | None = None) -> dict:
    query = db.query(Device)
    if site_id:
        query = query.filter(Device.site_id == site_id)
    devices = query.all()
    device_ids = {d.id for d in devices}

    links = db.query(TopologyLink).filter(
        TopologyLink.device_a_id.in_(device_ids),
        TopologyLink.device_b_id.in_(device_ids),
    ).all()

    return {
        "nodes": [
            {"id": str(d.id), "hostname": d.hostname, "vendor": d.vendor.name if d.vendor else None}
            for d in devices
        ],
        "edges": [
            {"source": str(l.device_a_id), "target": str(l.device_b_id),
             "discovered_via": l.discovered_via, "link_type": l.link_type}
            for l in links
        ],
    }
