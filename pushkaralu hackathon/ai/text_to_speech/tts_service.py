"""Multilingual Text-to-Speech and audio file caching for te, ta, en, hi."""

from __future__ import annotations

import asyncio
import base64
import hashlib
import os
import uuid
from pathlib import Path
from typing import Any, Dict, Optional

import edge_tts
import httpx
from gtts import gTTS

HF_MMS_TTS_MODELS: Dict[str, str] = {
    "te": "facebook/mms-tts-tel",
    "ta": "facebook/mms-tts-tam",
    "hi": "facebook/mms-tts-hin",
    "en": "facebook/mms-tts-eng",
}

EDGE_TTS_VOICES: Dict[str, str] = {
    "te": "te-IN-ShrutiNeural",
    "ta": "ta-IN-PallaviNeural",
    "hi": "hi-IN-SwaraNeural",
    "en": "en-IN-NeerjaNeural",
}

GTTS_LANGS = {"te", "ta", "hi", "en"}


def save_audio(
    audio_bytes: bytes,
    audio_dir: str | Path,
    filename: Optional[str] = None,
    extension: str = ".mp3",
) -> Dict[str, Any]:
    """Persist generated or uploaded audio bytes on disk and return storage metadata."""
    target_dir = Path(audio_dir)
    target_dir.mkdir(parents=True, exist_ok=True)
    ext = extension if extension.startswith(".") else f".{extension}"
    safe_name = filename or f"audio_{uuid.uuid4().hex[:12]}{ext}"
    file_path = target_dir / safe_name
    file_path.write_bytes(audio_bytes)
    return {
        "filename": safe_name,
        "file_path": str(file_path),
        "audio_url": f"/uploads/audio/{safe_name}",
        "size_bytes": len(audio_bytes),
    }


class TTSService:
    """
    Modular Indic TTS provider for Telugu (te), Tamil (ta), Hindi (hi), and English (en):
    1. External AI4Bharat IndicF5 / Colab GPU endpoint (`INDIC_TTS_URL`)
    2. Hugging Face Inference API (`facebook/mms-tts-{tel,tam,hin,eng}`)
    3. Microsoft Edge Neural TTS (`edge-tts`) for te, ta, hi, en
    4. gTTS fallback for te, ta, hi, en
    """

    def __init__(
        self,
        audio_dir: Optional[str | Path] = None,
        hf_api_key: Optional[str] = None,
        indic_tts_url: Optional[str] = None,
        provider: str = "auto",
    ) -> None:
        default_dir = Path(__file__).resolve().parents[2] / "backend" / "uploads" / "audio"
        self.audio_dir = Path(audio_dir or os.getenv("AUDIO_UPLOAD_DIR", str(default_dir)))
        self.audio_dir.mkdir(parents=True, exist_ok=True)
        self.hf_api_key = hf_api_key or os.getenv("HUGGINGFACE_API_KEY", "").strip()
        self.indic_tts_url = indic_tts_url or os.getenv("INDIC_TTS_URL", "").strip()
        self.provider = (provider or os.getenv("TTS_PROVIDER", "auto")).lower()

    def _cache_filename(self, text: str, lang: str, ext: str) -> str:
        digest = hashlib.sha256(f"{lang}:{text.strip()}".encode("utf-8")).hexdigest()[:20]
        return f"tts_{lang}_{digest}{ext}"

    async def synthesize(
        self,
        text: str,
        lang: str,
        file_prefix: str = "tts",
    ) -> Dict[str, Any]:
        cleaned = (text or "").strip()
        if not cleaned:
            return {"success": False, "audio_url": None, "error": "Empty text for speech synthesis."}

        if lang not in HF_MMS_TTS_MODELS:
            return {"success": False, "audio_url": None, "error": f"Unsupported TTS language: {lang}"}

        # Return cached file if already synthesized for this exact text + language
        for ext in (".mp3", ".wav", ".flac"):
            cached_name = self._cache_filename(cleaned, lang, ext)
            cached_path = self.audio_dir / cached_name
            if cached_path.exists() and cached_path.stat().st_size > 0:
                return {
                    "success": True,
                    "cached": True,
                    "filename": cached_name,
                    "file_path": str(cached_path),
                    "audio_url": f"/uploads/audio/{cached_name}",
                    "size_bytes": cached_path.stat().st_size,
                    "language": lang,
                    "provider": "cache",
                }

        # 1. External AI4Bharat IndicF5 / custom GPU inference endpoint
        if self.indic_tts_url and self.provider in ("auto", "indicf5"):
            res = await self._synth_indic_endpoint(cleaned, lang)
            if res["success"]:
                return res

        # 2. Hugging Face Inference API MMS-TTS
        if self.hf_api_key and self.provider in ("auto", "huggingface"):
            res = await self._synth_huggingface_mms(cleaned, lang)
            if res["success"]:
                return res

        # 3. Edge Neural TTS (te, ta, hi, en)
        if lang in EDGE_TTS_VOICES and self.provider in ("auto", "edge_tts"):
            res = await self._synth_edge_tts(cleaned, lang)
            if res["success"]:
                return res

        # 4. gTTS fallback (te, ta, hi, en)
        if lang in GTTS_LANGS and self.provider in ("auto", "gtts", "edge_tts"):
            res = await self._synth_gtts(cleaned, lang)
            if res["success"]:
                return res

        return {
            "success": False,
            "audio_url": None,
            "language": lang,
            "provider": "unavailable",
            "error": "TTS generation unavailable (offline or provider failed). Text response is preserved.",
        }

    async def _synth_indic_endpoint(self, text: str, lang: str) -> Dict[str, Any]:
        try:
            async with httpx.AsyncClient(timeout=45.0) as client:
                resp = await client.post(self.indic_tts_url, json={"text": text, "language": lang})
            if resp.status_code != 200:
                return {"success": False, "error": f"Indic TTS HTTP {resp.status_code}"}
            content_type = resp.headers.get("content-type", "")
            if "application/json" in content_type:
                payload = resp.json()
                b64 = payload.get("audio_base64") or ""
                if not b64:
                    return {"success": False, "error": "Indic TTS returned no audio_base64."}
                audio_bytes = base64.b64decode(b64)
                ext = f".{payload.get('format', 'wav').lstrip('.')}"
            else:
                audio_bytes = resp.content
                ext = ".mp3" if "mpeg" in content_type else ".wav"
            saved = save_audio(audio_bytes, self.audio_dir, self._cache_filename(text, lang, ext), ext)
            return {**saved, "success": True, "cached": False, "language": lang, "provider": "indicf5"}
        except Exception as exc:
            return {"success": False, "error": f"Indic TTS endpoint failed: {exc}"}

    async def _synth_huggingface_mms(self, text: str, lang: str) -> Dict[str, Any]:
        model = HF_MMS_TTS_MODELS[lang]
        url = f"https://router.huggingface.co/hf-inference/models/{model}"
        headers = {"Authorization": f"Bearer {self.hf_api_key}"}
        try:
            async with httpx.AsyncClient(timeout=45.0) as client:
                resp = await client.post(url, headers=headers, json={"inputs": text})
            if resp.status_code != 200 or not resp.content:
                return {
                    "success": False,
                    "audio_url": None,
                    "language": lang,
                    "provider": "huggingface_mms_tts",
                    "model": model,
                    "error": f"HF TTS HTTP {resp.status_code}: {resp.text[:180]}",
                }
            ctype = resp.headers.get("content-type", "audio/flac")
            ext = ".wav" if "wav" in ctype else ".mp3" if "mpeg" in ctype else ".flac"
            saved = save_audio(resp.content, self.audio_dir, self._cache_filename(text, lang, ext), ext)
            return {
                **saved,
                "success": True,
                "cached": False,
                "language": lang,
                "provider": "huggingface_mms_tts",
                "model": model,
            }
        except Exception as exc:
            return {
                "success": False,
                "audio_url": None,
                "language": lang,
                "provider": "huggingface_mms_tts",
                "model": model,
                "error": f"HF TTS failed: {exc}",
            }

    async def _synth_edge_tts(self, text: str, lang: str) -> Dict[str, Any]:
        voice = EDGE_TTS_VOICES[lang]
        filename = self._cache_filename(text, lang, ".mp3")
        target = self.audio_dir / filename
        try:
            communicate = edge_tts.Communicate(text, voice)
            await communicate.save(str(target))
            if not target.exists() or target.stat().st_size == 0:
                return {"success": False, "error": "edge-tts created an empty file."}
            return {
                "success": True,
                "cached": False,
                "filename": filename,
                "file_path": str(target),
                "audio_url": f"/uploads/audio/{filename}",
                "size_bytes": target.stat().st_size,
                "language": lang,
                "provider": "edge_tts",
                "voice": voice,
            }
        except Exception as exc:
            if target.exists():
                target.unlink(missing_ok=True)
            return {"success": False, "error": f"edge-tts failed: {exc}"}

    async def _synth_gtts(self, text: str, lang: str) -> Dict[str, Any]:
        filename = self._cache_filename(text, lang, ".mp3")
        target = self.audio_dir / filename

        def _write() -> None:
            tts = gTTS(text=text, lang=lang, slow=False)
            tts.save(str(target))

        try:
            await asyncio.to_thread(_write)
            if not target.exists() or target.stat().st_size == 0:
                return {"success": False, "error": "gTTS created an empty file."}
            return {
                "success": True,
                "cached": False,
                "filename": filename,
                "file_path": str(target),
                "audio_url": f"/uploads/audio/{filename}",
                "size_bytes": target.stat().st_size,
                "language": lang,
                "provider": "gtts",
            }
        except Exception as exc:
            if target.exists():
                target.unlink(missing_ok=True)
            return {"success": False, "error": f"gTTS failed: {exc}"}


_default_tts_service: Optional[TTSService] = None


def get_tts_service() -> TTSService:
    global _default_tts_service
    if _default_tts_service is None:
        _default_tts_service = TTSService()
    return _default_tts_service


async def generate_speech(text: str, lang: str, file_prefix: str = "tts") -> Dict[str, Any]:
    """Generate and cache speech in the detected language (te, ta, en, hi)."""
    return await get_tts_service().synthesize(text=text, lang=lang, file_prefix=file_prefix)
