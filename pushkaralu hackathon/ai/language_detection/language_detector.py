"""Automatic language detection for Telugu, Tamil, English, and Hindi."""

from __future__ import annotations

import re
from typing import Any, Dict, Optional

from langdetect import DetectorFactory, LangDetectException, detect_langs

DetectorFactory.seed = 42

SUPPORTED_LANGUAGES: Dict[str, Dict[str, str]] = {
    "te": {"name": "Telugu", "native_name": "తెలుగు", "bcp47": "te-IN"},
    "ta": {"name": "Tamil", "native_name": "தமிழ்", "bcp47": "ta-IN"},
    "en": {"name": "English", "native_name": "English", "bcp47": "en-IN"},
    "hi": {"name": "Hindi", "native_name": "हिन्दी", "bcp47": "hi-IN"},
}

WHISPER_LANG_ALIASES: Dict[str, str] = {
    "te": "te",
    "tel": "te",
    "telugu": "te",
    "ta": "ta",
    "tam": "ta",
    "tamil": "ta",
    "en": "en",
    "eng": "en",
    "english": "en",
    "hi": "hi",
    "hin": "hi",
    "hindi": "hi",
}

SCRIPT_RANGES = {
    "te": re.compile(r"[\u0C00-\u0C7F]"),
    "ta": re.compile(r"[\u0B80-\u0BFF]"),
    "hi": re.compile(r"[\u0900-\u097F]"),
}

LATIN_RE = re.compile(r"[A-Za-z]")
NON_ENGLISH_LATIN_DIACRITICS_RE = re.compile(r"[àáâãäåæçèéêëìíîïñòóôõöøùúûüýÿ¿¡ß]")

ENGLISH_HINT_WORDS = {
    "a", "an", "the", "is", "are", "was", "were", "be", "am", "do", "does", "did",
    "can", "could", "will", "would", "should", "may", "please", "thank", "thanks",
    "hi", "hello", "hey", "where", "what", "when", "how", "which", "who", "why",
    "i", "we", "you", "my", "our", "me", "us", "this", "that", "here", "there",
    "near", "nearest", "find", "get", "give", "tell", "show", "need", "want",
    "in", "on", "at", "to", "for", "from", "of", "and", "or", "with", "about",
    "ghat", "ghats", "bath", "bathing", "snan", "snanam", "river", "godavari",
    "pushkaralu", "pushkar", "rajahmundry", "kotilingala", "water", "drinking",
    "kiosk", "tap", "food", "annadanam", "meal", "meals", "prasad", "eat",
    "medical", "camp", "camps", "doctor", "hospital", "hospitals", "clinic",
    "ambulance", "emergency", "police", "rescue", "fire", "helpline", "first", "aid",
    "toilet", "toilets", "washroom", "restroom", "bathroom", "sanitation",
    "parking", "park", "car", "bike", "vehicle", "bus", "train", "railway",
    "station", "shuttle", "transport", "route", "routes", "road", "way", "reach",
    "timing", "timings", "time", "hours", "schedule", "open", "close",
    "accommodation", "stay", "room", "rooms", "hotel", "shelter", "dharamshala",
    "lost", "found", "missing", "child", "wheelchair", "elderly", "senior",
    "disabled", "ecart", "help", "desk", "booth", "center", "centre", "info",
    "information", "location", "address", "contact", "number", "map",
}

FOREIGN_LATIN_STOPWORDS = {
    "bonjour", "merci", "salut", "comment", "allez", "vous", "avec", "pour",
    "hola", "gracias", "donde", "esta", "como", "estas", "buenos", "dias", "para",
    "guten", "danke", "wie", "geht", "bitte", "warum", "wohin",
    "obrigado", "obrigada", "tudo", "bom", "ciao", "grazie", "prego", "dove",
}


def normalize_language_code(raw: Optional[str]) -> Optional[str]:
    if not raw:
        return None
    cleaned = raw.strip().lower().split("-")[0].split("_")[0]
    return WHISPER_LANG_ALIASES.get(cleaned)


def _detect_by_unicode_script(text: str) -> tuple[Optional[str], float]:
    counts: Dict[str, int] = {}
    for code, pattern in SCRIPT_RANGES.items():
        matches = pattern.findall(text)
        if matches:
            counts[code] = len(matches)

    latin_count = len(LATIN_RE.findall(text))
    total_alpha = sum(counts.values()) + latin_count
    if total_alpha == 0:
        return None, 0.0

    if counts:
        top_code = max(counts, key=counts.get)
        ratio = counts[top_code] / total_alpha
        confidence = min(0.99, 0.72 + ratio * 0.27) if counts[top_code] >= 2 else 0.75
        return top_code, round(confidence, 3)

    return None, 0.0


def detect_language(
    text: Optional[str] = None,
    audio_detected_lang: Optional[str] = None,
    audio_confidence: Optional[float] = None,
) -> Dict[str, Any]:
    """
    Automatically detect whether input is Telugu (te), Tamil (ta),
    English (en), or Hindi (hi). Never forces a wrong language when uncertain,
    and avoids langdetect misclassifying short English/Pushkaralu queries as tl/af/it/sw.
    """
    cleaned = (text or "").strip()
    normalized_audio_lang = normalize_language_code(audio_detected_lang)

    if not cleaned and not normalized_audio_lang:
        return {
            "language": None,
            "language_name": None,
            "native_name": None,
            "confidence": 0.0,
            "uncertain": True,
            "method": "none",
            "reason": "Empty or unclear input; please repeat your question or type it.",
        }

    if cleaned:
        script_lang, script_conf = _detect_by_unicode_script(cleaned)
        if script_lang:
            meta = SUPPORTED_LANGUAGES[script_lang]
            return {
                "language": script_lang,
                "language_name": meta["name"],
                "native_name": meta["native_name"],
                "confidence": script_conf,
                "uncertain": False,
                "method": "unicode_script",
                "reason": f"Detected {meta['name']} script characters.",
            }

        # Check for non-supported non-Latin scripts (e.g. Bengali, Kannada, Odia, Arabic, Chinese)
        non_ascii_letters = [ch for ch in cleaned if ch.isalpha() and not ch.isascii() and not NON_ENGLISH_LATIN_DIACRITICS_RE.match(ch.lower())]
        if non_ascii_letters:
            return {
                "language": None,
                "language_name": None,
                "native_name": None,
                "confidence": 0.8,
                "uncertain": True,
                "method": "unsupported_script",
                "reason": "Detected an unsupported script. Supported languages: Telugu, Tamil, English, Hindi.",
            }

        latin_chars = len(LATIN_RE.findall(cleaned))
        if latin_chars == 0:
            return {
                "language": None,
                "language_name": None,
                "native_name": None,
                "confidence": 0.1,
                "uncertain": True,
                "method": "punctuation_only",
                "reason": "Input contains no recognizable words in Telugu, Tamil, English, or Hindi.",
            }

        if normalized_audio_lang and (audio_confidence or 0.0) >= 0.6:
            meta = SUPPORTED_LANGUAGES[normalized_audio_lang]
            return {
                "language": normalized_audio_lang,
                "language_name": meta["name"],
                "native_name": meta["native_name"],
                "confidence": round(float(audio_confidence), 3),
                "uncertain": False,
                "method": "asr_audio_hint",
                "reason": f"Detected {meta['name']} from speech recognition.",
            }

        words = re.findall(r"[a-z]+", cleaned.lower())
        has_english_hint = any(w in ENGLISH_HINT_WORDS for w in words)
        has_foreign_stopword = any(w in FOREIGN_LATIN_STOPWORDS for w in words)
        has_foreign_diacritic = bool(NON_ENGLISH_LATIN_DIACRITICS_RE.search(cleaned.lower()))

        if has_foreign_stopword or has_foreign_diacritic:
            return {
                "language": None,
                "language_name": None,
                "native_name": None,
                "confidence": 0.85,
                "uncertain": True,
                "method": "unsupported_language",
                "reason": "Detected an unsupported non-English language. Supported languages: Telugu, Tamil, English, Hindi.",
            }

        if has_english_hint:
            meta = SUPPORTED_LANGUAGES["en"]
            return {
                "language": "en",
                "language_name": meta["name"],
                "native_name": meta["native_name"],
                "confidence": 0.9,
                "uncertain": False,
                "method": "english_vocabulary",
                "reason": "Detected English query.",
            }

        try:
            candidates = detect_langs(cleaned)
            if candidates:
                best = candidates[0]
                mapped = normalize_language_code(best.lang)
                en_prob = next((c.prob for c in candidates if c.lang == "en"), 0.0)
                if mapped and best.prob >= 0.55:
                    meta = SUPPORTED_LANGUAGES[mapped]
                    return {
                        "language": mapped,
                        "language_name": meta["name"],
                        "native_name": meta["native_name"],
                        "confidence": round(float(best.prob), 3),
                        "uncertain": False,
                        "method": "langdetect",
                        "reason": f"Detected {meta['name']} with probability {best.prob:.2f}.",
                    }
                if en_prob >= 0.12 or len(words) <= 5:
                    meta = SUPPORTED_LANGUAGES["en"]
                    return {
                        "language": "en",
                        "language_name": meta["name"],
                        "native_name": meta["native_name"],
                        "confidence": round(max(0.72, float(en_prob)), 3),
                        "uncertain": False,
                        "method": "latin_english_fallback",
                        "reason": "Short ASCII-script query classified as English.",
                    }
                if best.lang not in SUPPORTED_LANGUAGES and best.prob >= 0.75:
                    return {
                        "language": None,
                        "language_name": None,
                        "native_name": None,
                        "confidence": round(float(best.prob), 3),
                        "uncertain": True,
                        "method": "unsupported_language",
                        "reason": f"Detected unsupported language ({best.lang}). Supported languages: Telugu, Tamil, English, Hindi.",
                    }
        except LangDetectException:
            pass

        if latin_chars >= 2:
            meta = SUPPORTED_LANGUAGES["en"]
            return {
                "language": "en",
                "language_name": meta["name"],
                "native_name": meta["native_name"],
                "confidence": 0.7,
                "uncertain": False,
                "method": "ascii_fallback",
                "reason": "ASCII text classified as English.",
            }

    if normalized_audio_lang:
        conf = float(audio_confidence or 0.65)
        meta = SUPPORTED_LANGUAGES[normalized_audio_lang]
        return {
            "language": normalized_audio_lang,
            "language_name": meta["name"],
            "native_name": meta["native_name"],
            "confidence": round(conf, 3),
            "uncertain": conf < 0.5,
            "method": "asr_audio",
            "reason": f"Detected {meta['name']} from audio stream.",
        }

    return {
        "language": None,
        "language_name": None,
        "native_name": None,
        "confidence": 0.0,
        "uncertain": True,
        "method": "uncertain",
        "reason": "Language detection uncertain. Please repeat clearly or enter text.",
    }
