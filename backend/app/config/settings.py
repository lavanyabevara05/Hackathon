"""Application configuration loaded from environment variables."""

from __future__ import annotations

from functools import lru_cache
from pathlib import Path
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]
PROJECT_ROOT = BACKEND_DIR.parent


class Settings(BaseSettings):
    APP_NAME: str = "Pushkaralu Sahayak"
    APP_ENV: str = "development"
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"

    MONGODB_URI: str = "mongodb://localhost:27017"
    MONGODB_DB_NAME: str = "pushkaralu_sahayak"
    USE_LOCAL_DB_FALLBACK: bool = True

    JWT_SECRET_KEY: str = "pushkaralu-sahayak-dev-secret-change-in-production"
    JWT_ALGORITHM: str = "HS256"
    JWT_ACCESS_TOKEN_EXPIRE_MINUTES: int = 720

    SEED_ADMIN_NAME: str = "System Administrator"
    SEED_ADMIN_EMAIL: str = "admin@pushkaralusahayak.org"
    SEED_ADMIN_USERNAME: str = "admin"
    SEED_ADMIN_PASSWORD: str = "Admin@Pushkaralu2027"
    SEED_VOLUNTEER_NAME: str = "Ramesh Volunteer"
    SEED_VOLUNTEER_EMAIL: str = "volunteer@pushkaralusahayak.org"
    SEED_VOLUNTEER_USERNAME: str = "volunteer1"
    SEED_VOLUNTEER_PASSWORD: str = "Volunteer@2027"

    HUGGINGFACE_API_KEY: str = ""
    HF_WHISPER_MODEL: str = "openai/whisper-large-v3-turbo"
    HF_TRANSLATION_MODEL: str = "facebook/nllb-200-distilled-600M"
    ASR_PROVIDER: str = "auto"
    TRANSLATION_PROVIDER: str = "auto"
    TTS_PROVIDER: str = "auto"

    OPENAI_API_KEY: str = ""
    OPENAI_BASE_URL: str = "https://api.openai.com/v1"
    OPENAI_WHISPER_MODEL: str = "whisper-1"
    INDIC_TTS_URL: str = ""

    AI_CONFIDENCE_THRESHOLD: float = 0.35
    AUDIO_UPLOAD_DIR: str = str(BACKEND_DIR / "uploads" / "audio")

    model_config = SettingsConfigDict(
        env_file=str(BACKEND_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origin_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

    @property
    def audio_upload_path(self) -> Path:
        p = Path(self.AUDIO_UPLOAD_DIR)
        if not p.is_absolute():
            p = BACKEND_DIR / p
        p.mkdir(parents=True, exist_ok=True)
        return p


@lru_cache
def get_settings() -> Settings:
    return Settings()
