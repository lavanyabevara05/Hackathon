"""Verification script for all 4 languages across language detection, translation, retrieval, and TTS."""

from __future__ import annotations

import asyncio
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from ai.knowledge_retrieval import generate_answer
from ai.language_detection import detect_language
from ai.text_to_speech import generate_speech
from ai.translation import translate_from_english, translate_to_english
from backend.app.database.mongodb import db_manager, get_database

SAMPLE_QUERIES = [
    ("te", "గోదావరి స్నాన ఘాట్ ఎక్కడ ఉంది?"),
    ("ta", "குடிநீர் வசதி எங்கே உள்ளது?"),
    ("hi", "चिकित्सा शिविर कहाँ है?"),
    ("en", "Where is the nearest medical camp?"),
]


async def run_ai_checks() -> None:
    db = await get_database()
    kb = await db["knowledge_base"].find({}).to_list(length=500)
    print(f"Loaded {len(kb)} knowledge base records (mode={db_manager.mode})\n")

    for expected_lang, text in SAMPLE_QUERIES:
        det = detect_language(text)
        tr_en = await translate_to_english(text, det["language"] or expected_lang)
        en_query = tr_en.get("translated_text") or text
        ans = generate_answer(en_query, kb)
        tr_native = await translate_from_english(ans["answer_english"], expected_lang)
        native_ans = tr_native.get("translated_text") or ans["answer_english"]
        tts = await generate_speech(native_ans, expected_lang)

        print(f"--- [{expected_lang}] {text}")
        print(f"  Detected: {det['language']} ({det['language_name']}, conf={det['confidence']})")
        print(f"  English : {en_query} (tr_ok={tr_en['success']})")
        print(f"  Answered: {ans['answered']} | Escalate: {ans['should_escalate']} | Cat: {ans['category']}")
        print(f"  Native  : {native_ans[:100]}... (tr_ok={tr_native['success']})")
        print(f"  TTS     : ok={tts.get('success')} provider={tts.get('provider')} url={tts.get('audio_url')} err={tts.get('error')}")
    await db_manager.close()


if __name__ == "__main__":
    asyncio.run(run_ai_checks())
