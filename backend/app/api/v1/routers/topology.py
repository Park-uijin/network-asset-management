from datetime import datetime, timezone
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.deps import get_current_user, require_role
from app.models.topology import TopologyLink
from app.schemas.topology import TopologyLinkCreate
from app.services import topology_service as svc

router = APIRouter(prefix="/topology", tags=["topology"], dependencies=[Depends(get_current_user)])


@router.get("/graph")
def graph(site_id: str | None = None, db: Session = Depends(get_db)):
    return svc.get_graph(db, site_id)


@router.post("/links", status_code=201, dependencies=[Depends(require_role("admin", "operator"))])
def create_link(payload: TopologyLinkCreate, db: Session = Depends(get_db)):
    link = TopologyLink(
        **payload.model_dump(), discovered_via="manual", last_seen=datetime.now(timezone.utc),
    )
    db.add(link)
    db.commit()
    db.refresh(link)
    return {"id": str(link.id)}
