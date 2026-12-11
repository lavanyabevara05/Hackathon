"""End-to-end multilingual AI voice/text assistant and conversation service."""

from __future__ import annotations

from typing import Any, Dict, List, Optional

from ai.knowledge_retrieval import generate_answer
from ai.language_detection import SUPPORTED_LANGUAGES, detect_language, normalize_language_code
from ai.speech_recognition import transcribe_audio
from ai.text_to_speech import generate_speech
from ai.translation import translate_from_english, translate_to_english
from backend.app.config.settings import get_settings
from backend.app.models.conversation import build_conversation_doc
from backend.app.models.user import new_id
from backend.app.utils.audio_utils import register_tts_audio, store_uploaded_audio
from backend.app.utils.response_utils import clean_doc, clean_docs


async def _get_confidence_threshold(db: Any) -> float:
    setting = await db["system_settings"].find_one({"key": "ai_settings"})
    if setting and setting.get("ai_confidence_threshold") is not None:
        return float(setting["ai_confidence_threshold"])
    return get_settings().AI_CONFIDENCE_THRESHOLD


async def process_pilgrim_query(
    *,
    db: Any,
    volunteer_user: Dict[str, Any],
    text_query: Optional[str] = None,
    audio_bytes: Optional[bytes] = None,
    audio_filename: str = "recording.webm",
    audio_content_type: str = "audio/webm",
    browser_transcript: Optional[str] = None,
    browser_lang_hint: Optional[str] = None,
    preferred_language: Optional[str] = None,
) -> Dict[str, Any]:
    input_mode = "voice" if audio_bytes is not None else "text"
    conversation_id = new_id("CON")

    raw_pref = (preferred_language or "").strip().lower()
    normalized_pref: Optional[str] = None
    if raw_pref and raw_pref != "auto":
        normalized_pref = normalize_language_code(raw_pref)
        if not normalized_pref:
            msg = "Unsupported language selected. Supported languages are Telugu, Tamil, English, and Hindi."
            return {
                "status": "uncertain_input",
                "ask_repeat": True,
                "conversation_id": None,
                "detected_language": None,
                "detected_language_name": None,
                "language_confidence": 0.0,
                "original_transcription": (text_query or browser_transcript or "").strip(),
                "english_transcription": "",
                "ai_response_english": msg,
                "ai_response_native": msg,
                "original_audio_url": None,
                "audio_url": None,
                "asr_metadata": {},
                "reason": msg,
            }

    original_audio_url: Optional[str] = None
    asr_meta: Dict[str, Any] = {}
    original_text = (text_query or "").strip()

    # Step 1 & 2: Speech recognition + language detection if voice input
    if audio_bytes is not None:
        asr_res = await transcribe_audio(
            audio_bytes=audio_bytes,
            filename=audio_filename,
            content_type=audio_content_type,
            browser_transcript=browser_transcript,
            browser_lang_hint=normalized_pref or browser_lang_hint,
        )
        asr_meta = {
            "provider": asr_res.get("provider"),
            "model": asr_res.get("model"),
            "is_demo": asr_res.get("is_demo", False),
            "note": asr_res.get("note"),
            "error": asr_res.get("error"),
        }
        original_text = (asr_res.get("text") or "").strip()
        detected_lang = asr_res.get("detected_language")
        lang_uncertain = bool(asr_res.get("uncertain", False)) or not bool(original_text)
        lang_conf = float(asr_res.get("confidence") or 0.0)
        lang_reason = asr_res.get("error") or asr_res.get("note") or "Detected from speech recognition."

        if audio_bytes:
            stored_orig = await store_uploaded_audio(
                db=db,
                audio_bytes=audio_bytes,
                original_filename=audio_filename,
                mime_type=audio_content_type,
                language=detected_lang or "unknown",
                reference_type="pilgrim_query",
                reference_id=conversation_id,
            )
            original_audio_url = stored_orig["audio_url"]
    else:
        lang_info = detect_language(
            original_text,
            audio_detected_lang=normalized_pref,
            audio_confidence=0.88 if normalized_pref else None,
        )
        detected_lang = lang_info.get("language")
        lang_uncertain = bool(lang_info.get("uncertain", False))
        lang_conf = float(lang_info.get("confidence") or 0.0)
        lang_reason = lang_info.get("reason", "")

    # If speech/language is uncertain or unsupported, ask pilgrim to repeat without fabricating an answer
    if lang_uncertain or not detected_lang or detected_lang not in SUPPORTED_LANGUAGES:
        repeat_en = (
            asr_meta.get("error")
            or lang_reason
            or "Could not understand the speech or language clearly. Please repeat or type your question in Telugu, Tamil, English, or Hindi."
        )
        return {
            "status": "uncertain_input",
            "ask_repeat": True,
            "conversation_id": None,
            "detected_language": None,
            "detected_language_name": None,
            "language_confidence": lang_conf,
            "original_transcription": original_text,
            "english_transcription": "",
            "ai_response_english": repeat_en,
            "ai_response_native": repeat_en,
            "original_audio_url": original_audio_url,
            "audio_url": None,
            "asr_metadata": asr_meta,
            "reason": lang_reason,
        }

    lang_meta = SUPPORTED_LANGUAGES[detected_lang]
    lang_name = lang_meta["name"]

    # Step 3: Translate pilgrim question to English (preserving original native transcription)
    # Never display original native text as the English translation if translation fails.
    translation_failed = False
    translation_error = None
    if detected_lang == "en":
        english_query = original_text
        english_display = original_text
        tr_to_en_meta = {"provider": "identity", "success": True}
    else:
        tr_to_en = await translate_to_english(original_text, detected_lang)
        tr_to_en_meta = {
            "provider": tr_to_en.get("provider"),
            "model": tr_to_en.get("model"),
            "success": tr_to_en.get("success", False),
            "error": tr_to_en.get("error"),
        }
        if tr_to_en.get("success") and tr_to_en.get("translated_text"):
            english_query = tr_to_en["translated_text"]
            english_display = english_query
        else:
            english_query = ""
            english_display = ""
            translation_failed = True
            translation_error = tr_to_en.get("error") or "Translation to English failed."

    # Step 4 & 5: Search verified Pushkaralu knowledge base & run safety/confidence checks
    kb_entries = await db["knowledge_base"].find({}).to_list(length=500)
    threshold = await _get_confidence_threshold(db)
    answer_res = generate_answer(
        english_query=english_query,
        kb_entries=kb_entries,
        language_uncertain=False,
        translation_failed=translation_failed,
        confidence_threshold=threshold,
    )

    ai_response_english = answer_res["answer_english"]

    # Step 6: Translate AI answer back into the detected native language
    native_translation_failed = False
    if detected_lang == "en":
        ai_response_native = ai_response_english
        tr_from_en_meta = {"provider": "identity", "success": True}
    else:
        tr_from_en = await translate_from_english(ai_response_english, detected_lang)
        tr_from_en_meta = {
            "provider": tr_from_en.get("provider"),
            "model": tr_from_en.get("model"),
            "success": tr_from_en.get("success", False),
            "error": tr_from_en.get("error"),
        }
        if tr_from_en.get("success") and tr_from_en.get("translated_text"):
            ai_response_native = tr_from_en["translated_text"]
        else:
            ai_response_native = ""
            native_translation_failed = True
            translation_error = translation_error or tr_from_en.get("error") or "Native-language translation failed."
            answer_res["needs_human"] = True
            answer_res["answered"] = False

    # Step 7: Generate and cache TTS audio in detected native language (only when native text exists)
    tts_text = ai_response_native or ""
    if tts_text:
        tts_res = await generate_speech(tts_text, detected_lang, file_prefix=conversation_id)
    else:
        tts_res = {"success": False, "provider": "skipped", "error": "Native translation unavailable for TTS."}
    audio_url = await register_tts_audio(
        db=db,
        tts_result=tts_res,
        language=detected_lang,
        reference_type="conversation_response",
        reference_id=conversation_id,
    )

    # Step 8: Flag status clearly for volunteers when human assistance is needed
    needs_human = bool(answer_res.get("needs_human", False))
    conv_status = "answered" if answer_res["answered"] and not needs_human else "needs_human"

    conv_doc = build_conversation_doc(
        conversation_id=conversation_id,
        volunteer_id=volunteer_user["user_id"],
        volunteer_name=volunteer_user["name"],
        detected_language=detected_lang,
        detected_language_name=lang_name,
        original_transcription=original_text,
        english_transcription=english_display,
        ai_response_english=ai_response_english,
        ai_response_native=ai_response_native,
        original_audio_url=original_audio_url,
        audio_url=audio_url,
        category=answer_res["category"],
        confidence=answer_res["confidence"],
        status=conv_status,
        is_emergency=answer_res["is_emergency"],
        sources=answer_res.get("sources", []),
        ticket_id=None,
        input_mode=input_mode,
        ai_metadata={
            "asr": asr_meta,
            "translate_to_en": tr_to_en_meta,
            "translate_from_en": tr_from_en_meta,
            "translation_failed": translation_failed,
            "native_translation_failed": native_translation_failed,
            "translation_error": translation_error,
            "tts": {
                "success": tts_res.get("success", False),
                "provider": tts_res.get("provider"),
                "cached": tts_res.get("cached", False),
                "error": tts_res.get("error"),
            },
            "language_confidence": lang_conf,
            "safety_reason": answer_res.get("reason"),
            "needs_human": needs_human,
        },
    )
    await db["conversations"].insert_one(conv_doc)

    cleaned = clean_doc(conv_doc)
    cleaned["emergency_cards"] = answer_res.get("emergency_cards", [])
    cleaned["needs_human"] = needs_human
    cleaned["ask_repeat"] = False
    return cleaned


async def list_conversations(
    db: Any,
    *,
    volunteer_id: Optional[str] = None,
    language: Optional[str] = None,
    status_filter: Optional[str] = None,
    category: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = 200,
) -> List[Dict[str, Any]]:
    filt: Dict[str, Any] = {}
    if volunteer_id:
        filt["volunteer_id"] = volunteer_id
    if language and language != "all":
        filt["detected_language"] = language
    if status_filter and status_filter != "all":
        if status_filter == "needs_human":
            filt["status"] = {"$in": ["needs_human", "escalated", "pending", "unanswered"]}
        else:
            filt["status"] = status_filter
    if category and category != "all":
        filt["category"] = category
    if search and search.strip():
        q = search.strip()
        filt["$or"] = [
            {"conversation_id": {"$regex": q, "$options": "i"}},
            {"original_transcription": {"$regex": q, "$options": "i"}},
            {"english_transcription": {"$regex": q, "$options": "i"}},
            {"ai_response_english": {"$regex": q, "$options": "i"}},
            {"ai_response_native": {"$regex": q, "$options": "i"}},
            {"volunteer_name": {"$regex": q, "$options": "i"}},
        ]
    docs = await db["conversations"].find(filt).sort("created_at", -1).limit(limit).to_list(length=limit)
    return clean_docs(docs)
