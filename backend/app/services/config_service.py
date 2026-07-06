import hashlib
import difflib
from datetime import datetime, timezone
from sqlalchemy.orm import Session

from app.models.config_file import ConfigFile


def save_config(db: Session, device_id: str, config_type: str, content: str, source: str) -> ConfigFile | None:
    content_hash = hashlib.sha256(content.encode()).hexdigest()

    latest = (
        db.query(ConfigFile)
        .filter_by(device_id=device_id, config_type=config_type)
        .order_by(ConfigFile.version_no.desc())
        .first()
    )
    if latest and latest.content_hash == content_hash:
        return None

    record = ConfigFile(
        device_id=device_id, config_type=config_type,
        version_no=(latest.version_no + 1) if latest else 1,
        content=content, content_hash=content_hash, file_size=len(content.encode()),
        source=source, uploaded_at=datetime.now(timezone.utc),
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


def diff_configs(base: ConfigFile, target: ConfigFile) -> list[str]:
    return list(difflib.unified_diff(
        base.content.splitlines(), target.content.splitlines(),
        fromfile=f"v{base.version_no}", tofile=f"v{target.version_no}", lineterm="",
    ))
