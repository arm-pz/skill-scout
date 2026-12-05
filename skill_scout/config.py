from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parent.parent
load_dotenv(ROOT / ".env")


def _price(name: str) -> float:
    return float(os.getenv(name) or 0)


@dataclass(frozen=True)
class Settings:
    aws_profile: str | None = os.getenv("AWS_PROFILE") or None
    aws_region: str = os.getenv("AWS_REGION", "us-east-1")
    embed_model_id: str = os.getenv("EMBED_MODEL_ID", "amazon.titan-embed-text-v2:0")
    chat_model_id: str = os.getenv("CHAT_MODEL_ID", "")
    price_in_per_1k: float = _price("PRICE_INPUT_PER_1K_TOKENS")
    price_out_per_1k: float = _price("PRICE_OUTPUT_PER_1K_TOKENS")
    price_embed_per_1k: float = _price("PRICE_EMBED_PER_1K_TOKENS")
    langfuse_enabled: bool = bool(
        os.getenv("LANGFUSE_PUBLIC_KEY") and os.getenv("LANGFUSE_SECRET_KEY")
    )
    repos_dir: Path = ROOT / "data" / "repos"
    chroma_dir: Path = ROOT / "data" / "chroma"
    logs_dir: Path = ROOT / "logs"
    collection: str = "skills"


settings = Settings()
