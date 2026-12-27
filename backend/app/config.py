"""Environment-based configuration for Four Box AI."""

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[1] / ".env")


def _csv(value: str) -> list[str]:
    return [item.strip() for item in value.split(",") if item.strip()]


@dataclass(frozen=True)
class Settings:
    app_name: str = os.getenv("APP_NAME", "Four Box AI")
    ai_base_url: str = os.getenv("AI_BASE_URL", "").rstrip("/")
    ai_api_key: str = os.getenv("AI_API_KEY", "")
    ai_model: str = os.getenv("AI_MODEL", "")
    allowed_origins: tuple[str, ...] = tuple(
        _csv(os.getenv("ALLOWED_ORIGINS", "http://localhost:5500,http://127.0.0.1:5500"))
    )
    max_message_chars: int = max(1, min(4000, int(os.getenv("MAX_MESSAGE_CHARS", "4000"))))
    max_history_messages: int = max(0, min(12, int(os.getenv("MAX_HISTORY_MESSAGES", "12"))))

    @property
    def ai_is_configured(self) -> bool:
        return bool(self.ai_base_url and self.ai_api_key and self.ai_model)


settings = Settings()
