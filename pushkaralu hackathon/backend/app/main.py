"""FastAPI application entry point for Pushkaralu Sahayak."""

from __future__ import annotations

import sys
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any, Dict

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

# Ensure project root is importable for `ai.*` and `backend.*`
PROJECT_ROOT = Path(__file__).resolve().parents[2]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from backend.app.config.settings import get_settings
from backend.app.database.indexes import ensure_indexes
from backend.app.database.mongodb import db_manager, get_database
from backend.app.routes import (
    admin_routes,
    assistant_routes,
    auth_routes,
    conversation_routes,
    emergency_routes,
    knowledge_routes,
    notification_routes,
    volunteer_routes,
    ws_routes,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    db = await get_database()
    await ensure_indexes(db)
    yield
    await db_manager.close()


settings = get_settings()

app = FastAPI(
    title="Pushkaralu Sahayak API",
    description="Multilingual AI Pilgrim Assistance System for Godavari Pushkaralu",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve cached/uploaded audio files for replay
app.mount(
    "/uploads/audio",
    StaticFiles(directory=str(settings.audio_upload_path)),
    name="audio_uploads",
)

app.include_router(auth_routes.router)
app.include_router(volunteer_routes.router)
app.include_router(assistant_routes.router)
app.include_router(conversation_routes.router)
app.include_router(knowledge_routes.router)
app.include_router(emergency_routes.router)
app.include_router(admin_routes.router)
app.include_router(notification_routes.router)
app.include_router(ws_routes.router)


@app.get("/api/health")
async def health_check() -> Dict[str, Any]:
    await get_database()
    return {
        "status": "ok",
        "app": settings.APP_NAME,
        "database_mode": db_manager.mode,
        "huggingface_configured": bool(settings.HUGGINGFACE_API_KEY),
        "whisper_model": settings.HF_WHISPER_MODEL,
        "supported_languages": ["te", "ta", "en", "hi"],
    }
