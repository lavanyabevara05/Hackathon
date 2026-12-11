"""WebSocket real-time notification endpoint."""

from __future__ import annotations

from fastapi import APIRouter, Query, WebSocket, WebSocketDisconnect

from backend.app.config.security import decode_access_token
from backend.app.database.mongodb import get_database
from backend.app.middleware.auth_middleware import REVOKED_TOKENS
from backend.app.services.websocket_manager import ws_manager

router = APIRouter(tags=["WebSocket"])


@router.websocket("/ws/notifications")
async def notifications_websocket(websocket: WebSocket, token: str = Query(default="")) -> None:
    if not token or token in REVOKED_TOKENS:
        await websocket.close(code=4001)
        return

    payload = decode_access_token(token)
    if not payload or not payload.get("sub"):
        await websocket.close(code=4001)
        return

    db = await get_database()
    user = await db["users"].find_one({"user_id": payload["sub"]})
    if not user or not user.get("is_active", True):
        await websocket.close(code=4003)
        return

    user_id = user["user_id"]
    role = user["role"]
    await ws_manager.connect(websocket, user_id, role)
    try:
        await websocket.send_json(
            {"event": "connected", "data": {"user_id": user_id, "role": role}}
        )
        while True:
            msg = await websocket.receive_text()
            if msg == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        await ws_manager.disconnect(websocket, user_id)
    except Exception:
        await ws_manager.disconnect(websocket, user_id)
