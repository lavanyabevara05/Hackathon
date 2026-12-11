"""Speech recognition via Hugging Face Whisper Large V3 Turbo and modular fallbacks."""

from __future__ import annotations

import os
from typing import Any, Dict, Optional

import httpx

from ai.language_detection import detect_language, normalize_language_code


class WhisperService:
    """
    Modular speech recognition provider supporting:
    1. Hugging Face Inference API (`openai/whisper-large-v3-turbo`)
    2. OpenAI/Groq-compatible Whisper endpoint
    3. Local Whisper (`faster-whisper` if installed and enabled)
    4. Explicit browser speech / demo fallback (never masquerades as live HF inference)
    """

    def __init__(
        self,
        hf_api_key: Optional[str] = None,
        hf_model: str = "openai/whisper-large-v3-turbo",
        hf_api_url: Optional[str] = None,
        openai_api_key: Optional[str] = None,
        openai_base_url: Optional[str] = None,
        provider: str = "auto",
    ) -> None:
        self.hf_api_key = hf_api_key or os.getenv("HUGGINGFACE_API_KEY", "").strip()
        self.hf_model = hf_model or os.getenv("HF_WHISPER_MODEL", "openai/whisper-large-v3-turbo")
        self.hf_api_url = (
            hf_api_url
            or os.getenv("HF_WHISPER_URL", "").strip()
            or f"https://router.huggingface.co/hf-inference/models/{self.hf_model}"
        )
        self.openai_api_key = openai_api_key or os.getenv("OPENAI_API_KEY", "").strip()
        self.openai_base_url = (
            openai_base_url or os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1").rstrip("/")
        )
        self.provider = (provider or os.getenv("ASR_PROVIDER", "auto")).lower()

    async def transcribe_bytes(
        self,
        audio_bytes: bytes,
        filename: str = "recording.webm",
        content_type: str = "audio/webm",
        browser_transcript: Optional[str] = None,
        browser_lang_hint: Optional[str] = None,
    ) -> Dict[str, Any]:
        if not audio_bytes and not (browser_transcript and browser_transcript.strip()):
            return {
                "success": False,
                "text": "",
                "detected_language": None,
                "confidence": 0.0,
                "uncertain": True,
                "provider": "none",
                "is_demo": False,
                "error": "No audio data received. Please speak clearly into the microphone.",
            }

        # 1. Try Hugging Face Inference API (openai/whisper-large-v3-turbo)
        if self.provider in ("auto", "huggingface") and self.hf_api_key and audio_bytes:
            hf_res = await self._transcribe_huggingface(audio_bytes, content_type)
            if hf_res["success"]:
                return hf_res
            # If HF fails and we don't have a browser transcript, report error transparently
            if not (browser_transcript and browser_transcript.strip()):
                return hf_res

        # 2. Try OpenAI / Groq Whisper compatible API if configured
        if self.provider in ("auto", "openai", "groq") and self.openai_api_key and audio_bytes:
            oai_res = await self._transcribe_openai_compatible(audio_bytes, filename, content_type)
            if oai_res["success"]:
                return oai_res
            if not (browser_transcript and browser_transcript.strip()):
                return oai_res

        # 3. Optional local faster-whisper if explicitly enabled or installed
        if self.provider == "local" and audio_bytes:
            local_res = self._transcribe_local_whisper(audio_bytes, filename)
            if local_res["success"] or not (browser_transcript and browser_transcript.strip()):
                return local_res

        # 4. Browser Web Speech transcript fallback captured alongside MediaRecorder audio
        if browser_transcript and browser_transcript.strip():
            cleaned = browser_transcript.strip()
            lang_info = detect_language(cleaned, audio_detected_lang=browser_lang_hint, audio_confidence=0.78)
            return {
                "success": not lang_info["uncertain"],
                "text": cleaned,
                "detected_language": lang_info["language"],
                "language_name": lang_info["language_name"],
                "confidence": lang_info["confidence"],
                "uncertain": lang_info["uncertain"],
                "provider": "browser_speech_fallback",
                "model": "Web Speech API + server language detector",
                "is_demo": not bool(self.hf_api_key),
                "note": "Transcribed via browser speech fallback because HUGGINGFACE_API_KEY is not configured or external ASR was unreachable.",
            }

        # 5. Transparent unavailable response (never fake successful AI transcription)
        return {
            "success": False,
            "text": "",
            "detected_language": None,
            "confidence": 0.0,
            "uncertain": True,
            "provider": "unconfigured",
            "model": self.hf_model,
            "is_demo": True,
            "error": (
                "Speech recognition requires HUGGINGFACE_API_KEY (for openai/whisper-large-v3-turbo) "
                "or browser speech capture. Please configure HUGGINGFACE_API_KEY in backend/.env or use text input."
            ),
        }

    async def _transcribe_huggingface(self, audio_bytes: bytes, content_type: str) -> Dict[str, Any]:
        headers = {
            "Authorization": f"Bearer {self.hf_api_key}",
            "Content-Type": content_type or "audio/webm",
        }
        try:
            async with httpx.AsyncClient(timeout=45.0) as client:
                resp = await client.post(self.hf_api_url, headers=headers, content=audio_bytes)
            if resp.status_code != 200:
                return {
                    "success": False,
                    "text": "",
                    "detected_language": None,
                    "confidence": 0.0,
                    "uncertain": True,
                    "provider": "huggingface",
                    "model": self.hf_model,
                    "is_demo": False,
                    "error": f"Hugging Face Whisper returned HTTP {resp.status_code}: {resp.text[:200]}",
                }
            data = resp.json()
            text = (data.get("text") or "").strip() if isinstance(data, dict) else ""
            raw_lang = None
            if isinstance(data, dict):
                raw_lang = data.get("language") or (data.get("chunks") or [{}])[0].get("language")
            lang_info = detect_language(text, audio_detected_lang=normalize_language_code(raw_lang), audio_confidence=0.88)
            if not text:
                return {
                    "success": False,
                    "text": "",
                    "detected_language": None,
                    "confidence": 0.0,
                    "uncertain": True,
                    "provider": "huggingface",
                    "model": self.hf_model,
                    "is_demo": False,
                    "error": "Speech was unclear or silent. Please ask the pilgrim to repeat.",
                }
            return {
                "success": not lang_info["uncertain"],
                "text": text,
                "detected_language": lang_info["language"],
                "language_name": lang_info["language_name"],
                "confidence": lang_info["confidence"],
                "uncertain": lang_info["uncertain"],
                "provider": "huggingface",
                "model": self.hf_model,
                "is_demo": False,
            }
        except Exception as exc:
            return {
                "success": False,
                "text": "",
                "detected_language": None,
                "confidence": 0.0,
                "uncertain": True,
                "provider": "huggingface",
                "model": self.hf_model,
                "is_demo": False,
                "error": f"Hugging Face Whisper request failed: {exc}",
            }

    async def _transcribe_openai_compatible(
        self, audio_bytes: bytes, filename: str, content_type: str
    ) -> Dict[str, Any]:
        model_name = os.getenv("OPENAI_WHISPER_MODEL", "whisper-1")
        url = f"{self.openai_base_url}/audio/transcriptions"
        headers = {"Authorization": f"Bearer {self.openai_api_key}"}
        files = {"file": (filename or "recording.webm", audio_bytes, content_type or "audio/webm")}
        data = {"model": model_name, "response_format": "verbose_json"}
        try:
            async with httpx.AsyncClient(timeout=45.0) as client:
                resp = await client.post(url, headers=headers, files=files, data=data)
            if resp.status_code != 200:
                return {
                    "success": False,
                    "text": "",
                    "detected_language": None,
                    "confidence": 0.0,
                    "uncertain": True,
                    "provider": "openai_compatible",
                    "model": model_name,
                    "is_demo": False,
                    "error": f"Whisper API returned HTTP {resp.status_code}: {resp.text[:200]}",
                }
            payload = resp.json()
            text = (payload.get("text") or "").strip()
            raw_lang = payload.get("language")
            lang_info = detect_language(text, audio_detected_lang=normalize_language_code(raw_lang), audio_confidence=0.9)
            return {
                "success": bool(text) and not lang_info["uncertain"],
                "text": text,
                "detected_language": lang_info["language"],
                "language_name": lang_info["language_name"],
                "confidence": lang_info["confidence"],
                "uncertain": lang_info["uncertain"] or not bool(text),
                "provider": "openai_compatible",
                "model": model_name,
                "is_demo": False,
            }
        except Exception as exc:
            return {
                "success": False,
                "text": "",
                "detected_language": None,
                "confidence": 0.0,
                "uncertain": True,
                "provider": "openai_compatible",
                "model": model_name,
                "is_demo": False,
                "error": f"OpenAI-compatible Whisper request failed: {exc}",
            }

    def _transcribe_local_whisper(self, audio_bytes: bytes, filename: str) -> Dict[str, Any]:
        try:
            import tempfile
            from faster_whisper import WhisperModel  # type: ignore

            model_size = os.getenv("LOCAL_WHISPER_MODEL", "large-v3-turbo")
            model = WhisperModel(model_size, device="cpu", compute_type="int8")
            suffix = os.path.splitext(filename or "audio.webm")[1] or ".webm"
            with tempfile.NamedTemporaryFile(suffix=suffix, delete=True) as tmp:
                tmp.write(audio_bytes)
                tmp.flush()
                segments, info = model.transcribe(tmp.name, beam_size=1)
                text = " ".join(seg.text.strip() for seg in segments).strip()
            lang_info = detect_language(
                text,
                audio_detected_lang=getattr(info, "language", None),
                audio_confidence=getattr(info, "language_probability", 0.8),
            )
            return {
                "success": bool(text) and not lang_info["uncertain"],
                "text": text,
                "detected_language": lang_info["language"],
                "language_name": lang_info["language_name"],
                "confidence": lang_info["confidence"],
                "uncertain": lang_info["uncertain"] or not bool(text),
                "provider": "local_faster_whisper",
                "model": model_size,
                "is_demo": False,
            }
        except ImportError:
            return {
                "success": False,
                "text": "",
                "detected_language": None,
                "confidence": 0.0,
                "uncertain": True,
                "provider": "local_faster_whisper",
                "is_demo": False,
                "error": "faster-whisper is not installed locally.",
            }
        except Exception as exc:
            return {
                "success": False,
                "text": "",
                "detected_language": None,
                "confidence": 0.0,
                "uncertain": True,
                "provider": "local_faster_whisper",
                "is_demo": False,
                "error": f"Local Whisper failed: {exc}",
            }
