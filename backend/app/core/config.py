from pydantic_settings import BaseSettings
from pydantic import field_validator


class Settings(BaseSettings):
    database_url: str = "postgresql://nams:nams@localhost:5432/nams"
    jwt_secret: str = "demo-only-secret-change-me"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60
    # 콤마로 구분된 origin 목록. 배포 시 프론트 정적 사이트 URL을 추가한다.
    cors_origins_raw: str = "http://localhost:5173"

    class Config:
        env_file = ".env"

    @field_validator("database_url")
    @classmethod
    def normalize_db_url(cls, v: str) -> str:
        # Render 등 일부 호스팅은 postgres:// 스킴을 주는데 SQLAlchemy 2.x는 postgresql://을 요구한다
        if v.startswith("postgres://"):
            return v.replace("postgres://", "postgresql://", 1)
        return v

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins_raw.split(",") if origin.strip()]


settings = Settings()
