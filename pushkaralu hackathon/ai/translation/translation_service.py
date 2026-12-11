"""Multilingual translation service supporting Telugu, Tamil, English, and Hindi."""

from __future__ import annotations

import asyncio
import html
import json
import os
import re
import time
from pathlib import Path
from typing import Any, Dict, List, Optional

import httpx
from deep_translator import GoogleTranslator

NLLB_LANG_CODES: Dict[str, str] = {
    "en": "eng_Latn",
    "te": "tel_Telu",
    "ta": "tam_Taml",
    "hi": "hin_Deva",
}

GOOGLE_LANG_CODES: Dict[str, str] = {
    "en": "en",
    "te": "te",
    "ta": "ta",
    "hi": "hi",
}

INDIC_SCRIPT_PATTERNS: Dict[str, re.Pattern[str]] = {
    "te": re.compile(r"[\u0C00-\u0C7F]"),
    "ta": re.compile(r"[\u0B80-\u0BFF]"),
    "hi": re.compile(r"[\u0900-\u097F]"),
}


def _chunk_text(text: str, max_len: int = 420) -> List[str]:
    cleaned = " ".join(text.split())
    if len(cleaned) <= max_len:
        return [cleaned]
    sentences = re.split(r"(?<=[.!?।])\s+", cleaned)
    chunks: List[str] = []
    current = ""
    for sent in sentences:
        if len(sent) > max_len:
            words = sent.split()
            for w in words:
                if len(current) + len(w) + 1 <= max_len:
                    current = f"{current} {w}".strip()
                else:
                    if current:
                        chunks.append(current)
                    current = w
        elif len(current) + len(sent) + 1 <= max_len:
            current = f"{current} {sent}".strip()
        else:
            if current:
                chunks.append(current)
            current = sent
    if current:
        chunks.append(current)
    return chunks or [cleaned[:max_len]]


def _is_valid_translation(source_text: str, translated_text: str, source_lang: str, target_lang: str) -> bool:
    if not translated_text or not translated_text.strip():
        return False
    tr = translated_text.strip()
    if "MYMEMORY WARNING" in tr.upper() or "PLEASE SELECT TWO DISTINCT LANGUAGES" in tr.upper():
        return False
    # Never accept untranslated Indic text when translating into English
    if target_lang == "en" and source_lang in INDIC_SCRIPT_PATTERNS:
        if INDIC_SCRIPT_PATTERNS[source_lang].search(tr) and not re.search(r"[A-Za-z]{2,}", tr):
            return False
        if tr.lower() == source_text.strip().lower():
            return False
    # Never accept untouched English sentence when translating into Indic languages
    if source_lang == "en" and target_lang in INDIC_SCRIPT_PATTERNS:
        if not INDIC_SCRIPT_PATTERNS[target_lang].search(tr) and tr.lower() == source_text.strip().lower():
            return False
    return True


class TranslationService:
    """
    Modular translation provider supporting all 4 supported languages (te, ta, en, hi):
    1. Hugging Face NLLB-200 (`facebook/nllb-200-distilled-600M`) when HUGGINGFACE_API_KEY is configured
    2. Google Translate GTX JSON endpoint
    3. MyMemory Translation API (reliable free fallback supporting te, ta, hi, en with chunking)
    4. `deep_translator.GoogleTranslator` fallback
    """

    def __init__(
        self,
        hf_api_key: Optional[str] = None,
        hf_model: str = "facebook/nllb-200-distilled-600M",
        provider: str = "auto",
    ) -> None:
        self.hf_api_key = hf_api_key or os.getenv("HUGGINGFACE_API_KEY", "").strip()
        self.hf_model = hf_model or os.getenv("HF_TRANSLATION_MODEL", "facebook/nllb-200-distilled-600M")
        self.hf_url = (
            os.getenv("HF_TRANSLATION_URL", "").strip()
            or f"https://router.huggingface.co/hf-inference/models/{self.hf_model}"
        )
        self.provider = (provider or os.getenv("TRANSLATION_PROVIDER", "auto")).lower()
        self._cache_path = Path(__file__).resolve().parents[2] / "backend" / "data" / "translation_cache.json"
        self._cache: Dict[tuple[str, str, str], str] = self._load_disk_cache()
        self._last_gtx_call: float = 0.0

    def _load_disk_cache(self) -> Dict[tuple[str, str, str], str]:
        try:
            if self._cache_path.exists():
                raw = json.loads(self._cache_path.read_text(encoding="utf-8"))
                out: Dict[tuple[str, str, str], str] = {}
                for k, v in raw.items():
                    parts = k.split("||", 2)
                    if len(parts) == 3 and isinstance(v, str) and v.strip():
                        out[(parts[0], parts[1], parts[2])] = v
                return out
        except Exception:
            pass
        return {}

    def _save_to_cache(self, cache_key: tuple[str, str, str], translated_text: str) -> None:
        self._cache[cache_key] = translated_text
        try:
            self._cache_path.parent.mkdir(parents=True, exist_ok=True)
            serialized = {f"{k[0]}||{k[1]}||{k[2]}": v for k, v in list(self._cache.items())[-500:]}
            self._cache_path.write_text(json.dumps(serialized, ensure_ascii=False, indent=2), encoding="utf-8")
        except Exception:
            pass

    async def translate(self, text: str, source_lang: str, target_lang: str) -> Dict[str, Any]:
        cleaned = (text or "").strip()
        if not cleaned:
            return {
                "success": False,
                "translated_text": "",
                "source_lang": source_lang,
                "target_lang": target_lang,
                "provider": "none",
                "error": "Empty text cannot be translated.",
            }

        if source_lang not in NLLB_LANG_CODES or target_lang not in NLLB_LANG_CODES:
            return {
                "success": False,
                "translated_text": "",
                "source_lang": source_lang,
                "target_lang": target_lang,
                "provider": "unsupported",
                "error": f"Unsupported language pair: {source_lang} -> {target_lang}.",
            }

        if source_lang == target_lang:
            return {
                "success": True,
                "translated_text": cleaned,
                "source_lang": source_lang,
                "target_lang": target_lang,
                "provider": "identity",
            }

        cache_key = (source_lang, target_lang, cleaned)
        if cache_key in self._cache:
            return {
                "success": True,
                "translated_text": self._cache[cache_key],
                "source_lang": source_lang,
                "target_lang": target_lang,
                "provider": "cache",
            }

        errors: List[str] = []

        # 1. Hugging Face NLLB-200 if configured
        if self.provider in ("huggingface", "auto") and self.hf_api_key:
            hf_res = await self._translate_huggingface(cleaned, source_lang, target_lang)
            if hf_res["success"]:
                self._save_to_cache(cache_key, hf_res["translated_text"])
                return hf_res
            errors.append(hf_res.get("error") or "Hugging Face translation failed")
            if self.provider == "huggingface":
                return hf_res

        # 2. Google Chrome-Ex endpoint (resilient against gtx 429 rate-limits)
        if self.provider in ("auto", "google", "clients5"):
            c5_res = await self._translate_clients5(cleaned, source_lang, target_lang)
            if c5_res["success"]:
                self._save_to_cache(cache_key, c5_res["translated_text"])
                return c5_res
            errors.append(c5_res.get("error") or "clients5 failed")

        # 3. Google Translate GTX API
        if self.provider in ("auto", "google", "gtx"):
            gtx_res = await self._translate_gtx(cleaned, source_lang, target_lang)
            if gtx_res["success"]:
                self._save_to_cache(cache_key, gtx_res["translated_text"])
                return gtx_res
            errors.append(gtx_res.get("error") or "GTX failed")

        # 4. Bing Translator (non-Google fallback immune to Google GTX 429 rate limits)
        if self.provider in ("auto", "bing"):
            bing_res = await self._translate_bing(cleaned, source_lang, target_lang)
            if bing_res["success"]:
                self._save_to_cache(cache_key, bing_res["translated_text"])
                return bing_res
            errors.append(bing_res.get("error") or "Bing failed")

        # 5. MyMemory Translation API (with chunking for longer KB answers)
        if self.provider in ("auto", "mymemory", "google"):
            mm_res = await self._translate_mymemory(cleaned, source_lang, target_lang)
            if mm_res["success"]:
                self._save_to_cache(cache_key, mm_res["translated_text"])
                return mm_res
            errors.append(mm_res.get("error") or "MyMemory failed")

        # 5. deep_translator fallback
        if self.provider in ("auto", "google", "deep_translator"):
            gt_res = await self._translate_deep_translator(cleaned, source_lang, target_lang)
            if gt_res["success"]:
                self._save_to_cache(cache_key, gt_res["translated_text"])
                return gt_res
            errors.append(gt_res.get("error") or "deep_translator failed")

        return {
            "success": False,
            "translated_text": "",
            "source_lang": source_lang,
            "target_lang": target_lang,
            "provider": self.provider,
            "error": "; ".join(errors) or "All translation providers failed.",
        }

    async def _translate_huggingface(
        self, text: str, source_lang: str, target_lang: str
    ) -> Dict[str, Any]:
        headers = {"Authorization": f"Bearer {self.hf_api_key}"}
        payload = {
            "inputs": text,
            "parameters": {
                "src_lang": NLLB_LANG_CODES[source_lang],
                "tgt_lang": NLLB_LANG_CODES[target_lang],
            },
            "options": {"wait_for_model": True},
        }
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                resp = await client.post(self.hf_url, headers=headers, json=payload)
            if resp.status_code != 200:
                return {
                    "success": False,
                    "translated_text": "",
                    "source_lang": source_lang,
                    "target_lang": target_lang,
                    "provider": "huggingface_nllb",
                    "model": self.hf_model,
                    "error": f"HF translation HTTP {resp.status_code}",
                }
            data = resp.json()
            translated = ""
            if isinstance(data, list) and data and isinstance(data[0], dict):
                translated = (data[0].get("translation_text") or data[0].get("generated_text") or "").strip()
            elif isinstance(data, dict):
                translated = (data.get("translation_text") or data.get("generated_text") or "").strip()

            if not _is_valid_translation(text, translated, source_lang, target_lang):
                return {
                    "success": False,
                    "translated_text": "",
                    "source_lang": source_lang,
                    "target_lang": target_lang,
                    "provider": "huggingface_nllb",
                    "model": self.hf_model,
                    "error": "Invalid or empty translation returned from Hugging Face.",
                }

            return {
                "success": True,
                "translated_text": translated,
                "source_lang": source_lang,
                "target_lang": target_lang,
                "provider": "huggingface_nllb",
                "model": self.hf_model,
            }
        except Exception as exc:
            return {
                "success": False,
                "translated_text": "",
                "source_lang": source_lang,
                "target_lang": target_lang,
                "provider": "huggingface_nllb",
                "model": self.hf_model,
                "error": f"HF translation failed: {exc}",
            }

    async def _translate_clients5(
        self, text: str, source_lang: str, target_lang: str
    ) -> Dict[str, Any]:
        src = GOOGLE_LANG_CODES[source_lang]
        tgt = GOOGLE_LANG_CODES[target_lang]
        url = "https://clients5.google.com/translate_a/t"
        chunks = _chunk_text(text, max_len=450)
        translated_parts: List[str] = []
        try:
            async with httpx.AsyncClient(timeout=12.0, headers={"User-Agent": "Mozilla/5.0"}) as client:
                for chunk in chunks:
                    resp = await client.get(
                        url,
                        params={"client": "dict-chrome-ex", "sl": src, "tl": tgt, "q": chunk},
                    )
                    if resp.status_code != 200:
                        return {
                            "success": False,
                            "translated_text": "",
                            "source_lang": source_lang,
                            "target_lang": target_lang,
                            "provider": "google_clients5",
                            "error": f"clients5 HTTP {resp.status_code}",
                        }
                    data = resp.json()
                    part = ""
                    if isinstance(data, list) and data:
                        if isinstance(data[0], str):
                            part = " ".join(s for s in data if isinstance(s, str)).strip()
                        elif isinstance(data[0], list):
                            part = " ".join(
                                seg[0] for seg in data if isinstance(seg, list) and seg and isinstance(seg[0], str)
                            ).strip()
                    if not _is_valid_translation(chunk, part, source_lang, target_lang):
                        return {
                            "success": False,
                            "translated_text": "",
                            "source_lang": source_lang,
                            "target_lang": target_lang,
                            "provider": "google_clients5",
                            "error": "clients5 returned empty or untranslated text.",
                        }
                    translated_parts.append(part)
            return {
                "success": True,
                "translated_text": " ".join(translated_parts).strip(),
                "source_lang": source_lang,
                "target_lang": target_lang,
                "provider": "google_clients5",
            }
        except Exception as exc:
            return {
                "success": False,
                "translated_text": "",
                "source_lang": source_lang,
                "target_lang": target_lang,
                "provider": "google_clients5",
                "error": f"clients5 translation failed: {exc}",
            }

    async def _translate_gtx(
        self, text: str, source_lang: str, target_lang: str
    ) -> Dict[str, Any]:
        src = GOOGLE_LANG_CODES[source_lang]
        tgt = GOOGLE_LANG_CODES[target_lang]
        url = "https://translate.googleapis.com/translate_a/single"
        params = {"client": "gtx", "sl": src, "tl": tgt, "dt": "t", "q": text}
        last_status = None
        try:
            async with httpx.AsyncClient(timeout=12.0) as client:
                for attempt in range(3):
                    elapsed = time.monotonic() - self._last_gtx_call
                    if elapsed < 0.35:
                        await asyncio.sleep(0.35 - elapsed)
                    self._last_gtx_call = time.monotonic()
                    resp = await client.get(url, params=params)
                    last_status = resp.status_code
                    if resp.status_code == 429 and attempt < 2:
                        await asyncio.sleep(1.5 * (attempt + 1))
                        continue
                    break
            if last_status != 200:
                return {
                    "success": False,
                    "translated_text": "",
                    "source_lang": source_lang,
                    "target_lang": target_lang,
                    "provider": "google_gtx",
                    "error": f"GTX HTTP {last_status}",
                }
            data = resp.json()
            segments = data[0] if isinstance(data, list) and data else []
            translated = "".join(seg[0] for seg in segments if isinstance(seg, list) and seg and seg[0]).strip()
            if not _is_valid_translation(text, translated, source_lang, target_lang):
                return {
                    "success": False,
                    "translated_text": "",
                    "source_lang": source_lang,
                    "target_lang": target_lang,
                    "provider": "google_gtx",
                    "error": "GTX returned empty or untranslated text.",
                }
            return {
                "success": True,
                "translated_text": translated,
                "source_lang": source_lang,
                "target_lang": target_lang,
                "provider": "google_gtx",
            }
        except Exception as exc:
            return {
                "success": False,
                "translated_text": "",
                "source_lang": source_lang,
                "target_lang": target_lang,
                "provider": "google_gtx",
                "error": f"GTX translation failed: {exc}",
            }

    async def _translate_mymemory(
        self, text: str, source_lang: str, target_lang: str
    ) -> Dict[str, Any]:
        src = GOOGLE_LANG_CODES[source_lang]
        tgt = GOOGLE_LANG_CODES[target_lang]
        chunks = _chunk_text(text, max_len=420)
        translated_parts: List[str] = []
        url = "https://api.mymemory.translated.net/get"
        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                for chunk in chunks:
                    resp = await client.get(url, params={"q": chunk, "langpair": f"{src}|{tgt}"})
                    if resp.status_code != 200:
                        return {
                            "success": False,
                            "translated_text": "",
                            "source_lang": source_lang,
                            "target_lang": target_lang,
                            "provider": "mymemory",
                            "error": f"MyMemory HTTP {resp.status_code}",
                        }
                    payload = resp.json()
                    if int(payload.get("responseStatus") or 200) != 200:
                        return {
                            "success": False,
                            "translated_text": "",
                            "source_lang": source_lang,
                            "target_lang": target_lang,
                            "provider": "mymemory",
                            "error": payload.get("responseDetails") or "MyMemory error",
                        }
                    part = html.unescape((payload.get("responseData") or {}).get("translatedText") or "").strip()
                    if not _is_valid_translation(chunk, part, source_lang, target_lang):
                        return {
                            "success": False,
                            "translated_text": "",
                            "source_lang": source_lang,
                            "target_lang": target_lang,
                            "provider": "mymemory",
                            "error": "MyMemory returned invalid or untranslated text.",
                        }
                    translated_parts.append(part)

            full_translation = " ".join(translated_parts).strip()
            return {
                "success": True,
                "translated_text": full_translation,
                "source_lang": source_lang,
                "target_lang": target_lang,
                "provider": "mymemory",
            }
        except Exception as exc:
            return {
                "success": False,
                "translated_text": "",
                "source_lang": source_lang,
                "target_lang": target_lang,
                "provider": "mymemory",
                "error": f"MyMemory translation failed: {exc}",
            }

    async def _translate_deep_translator(
        self, text: str, source_lang: str, target_lang: str
    ) -> Dict[str, Any]:
        src = GOOGLE_LANG_CODES[source_lang]
        tgt = GOOGLE_LANG_CODES[target_lang]

        def _sync_translate() -> str:
            return GoogleTranslator(source=src, target=tgt).translate(text)

        try:
            translated = await asyncio.to_thread(_sync_translate)
            translated = (translated or "").strip()
            if not _is_valid_translation(text, translated, source_lang, target_lang):
                return {
                    "success": False,
                    "translated_text": "",
                    "source_lang": source_lang,
                    "target_lang": target_lang,
                    "provider": "deep_translator",
                    "error": "Translation service returned empty or untranslated text.",
                }
            return {
                "success": True,
                "translated_text": translated,
                "source_lang": source_lang,
                "target_lang": target_lang,
                "provider": "deep_translator",
            }
        except Exception as exc:
            return {
                "success": False,
                "translated_text": "",
                "source_lang": source_lang,
                "target_lang": target_lang,
                "provider": "deep_translator",
                "error": f"deep_translator failed: {exc}",
            }

    async def _translate_bing(
        self, text: str, source_lang: str, target_lang: str
    ) -> Dict[str, Any]:
        src = GOOGLE_LANG_CODES[source_lang]
        tgt = GOOGLE_LANG_CODES[target_lang]
        chunks = _chunk_text(text, max_len=450)

        def _sync_bing() -> str:
            import warnings
            with warnings.catch_warnings():
                warnings.simplefilter("ignore")
                import translators as ts
            parts: List[str] = []
            for chunk in chunks:
                part = str(
                    ts.translate_text(
                        chunk,
                        translator="bing",
                        from_language=src,
                        to_language=tgt,
                        timeout=10,
                    )
                    or ""
                ).strip()
                parts.append(part)
            return " ".join(p for p in parts if p).strip()

        try:
            translated = await asyncio.to_thread(_sync_bing)
            if not _is_valid_translation(text, translated, source_lang, target_lang):
                return {
                    "success": False,
                    "translated_text": "",
                    "source_lang": source_lang,
                    "target_lang": target_lang,
                    "provider": "bing",
                    "error": "Bing returned empty or untranslated text.",
                }
            return {
                "success": True,
                "translated_text": translated,
                "source_lang": source_lang,
                "target_lang": target_lang,
                "provider": "bing",
            }
        except Exception as exc:
            return {
                "success": False,
                "translated_text": "",
                "source_lang": source_lang,
                "target_lang": target_lang,
                "provider": "bing",
                "error": f"Bing translation failed: {exc}",
            }


_default_translation_service: Optional[TranslationService] = None


def get_translation_service() -> TranslationService:
    global _default_translation_service
    if _default_translation_service is None:
        _default_translation_service = TranslationService()
    return _default_translation_service


async def translate_to_english(text: str, source_lang: str) -> Dict[str, Any]:
    """Translate pilgrim query from te/ta/hi/en to English while preserving original text."""
    service = get_translation_service()
    return await service.translate(text=text, source_lang=source_lang, target_lang="en")


async def translate_from_english(text: str, target_lang: str) -> Dict[str, Any]:
    """Translate English answer or admin solution into detected pilgrim language."""
    service = get_translation_service()
    return await service.translate(text=text, source_lang="en", target_lang=target_lang)
