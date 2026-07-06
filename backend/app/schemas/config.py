from datetime import datetime
from pydantic import BaseModel


class ConfigUpload(BaseModel):
    config_type: str
    content: str


class ConfigOut(BaseModel):
    id: str
    device_id: str
    config_type: str
    version_no: int
    content_hash: str
    file_size: int
    source: str
    uploaded_at: datetime
