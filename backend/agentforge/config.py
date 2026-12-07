"""Application configuration."""

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    anthropic_api_key: str = ""
    redis_url: str = "redis://localhost:6379"
    database_url: str = "sqlite+aiosqlite:///./agentforge.db"
    host: str = "0.0.0.0"
    port: int = 8000
    debug: bool = True

    # fault tolerance
    retry_max_attempts: int = 3
    retry_base_delay: float = 1.0
    retry_max_delay: float = 30.0
    breaker_failure_threshold: int = 3
    breaker_recovery_timeout: float = 30.0

    model_config = {"env_prefix": "AGENTFORGE_", "env_file": ".env"}


settings = Settings()
