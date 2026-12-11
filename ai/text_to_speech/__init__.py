"""Text-to-speech package."""

from .tts_service import TTSService, generate_speech, get_tts_service, save_audio

__all__ = ["TTSService", "generate_speech", "get_tts_service", "save_audio"]
