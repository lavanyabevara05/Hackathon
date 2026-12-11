"""Language detection package."""

from .language_detector import (
    SUPPORTED_LANGUAGES,
    detect_language,
    normalize_language_code,
)

__all__ = ["SUPPORTED_LANGUAGES", "detect_language", "normalize_language_code"]
