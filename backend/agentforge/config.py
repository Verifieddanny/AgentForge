"""Application configuration."""

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    anthropic_api_key: str = ""
    redis_url: str = "redis://localhost:6379"
    database_url: str = "sqlite+aiosqlite:///./agentforge.db"
    host: str = "0.0.0.0"
    port: int = 8000
    debug: bool = True

    model_config = {"env_prefix": "AGENTFORGE_", "env_file": ".env"}


settings = Settings()
