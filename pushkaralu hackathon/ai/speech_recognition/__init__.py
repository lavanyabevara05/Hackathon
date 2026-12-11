"""Speech recognition package."""

from .transcription import get_whisper_service, transcribe_audio
from .whisper_service import WhisperService

__all__ = ["WhisperService", "get_whisper_service", "transcribe_audio"]
