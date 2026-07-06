from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql://nams:nams@localhost:5432/nams"
    jwt_secret: str = "demo-only-secret-change-me"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60

    class Config:
        env_file = ".env"


settings = Settings()
