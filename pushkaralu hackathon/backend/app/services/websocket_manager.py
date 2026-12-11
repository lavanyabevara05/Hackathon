"""WebSocket connection manager for real-time volunteer and admin notifications."""

from __future__ import annotations

import asyncio
from typing import Any, Dict, List, Set

from fastapi import WebSocket


class WebSocketManager:
    def __init__(self) -> None:
        self._connections: Dict[str, Set[WebSocket]] = {}
        self._roles: Dict[WebSocket, str] = {}
        self._lock = asyncio.Lock()

    async def connect(self, websocket: WebSocket, user_id: str, role: str) -> None:
        await websocket.accept()
        async with self._lock:
            self._connections.setdefault(user_id, set()).add(websocket)
            self._roles[websocket] = role

    async def disconnect(self, websocket: WebSocket, user_id: str) -> None:
        async with self._lock:
            conns = self._connections.get(user_id)
            if conns and websocket in conns:
                conns.remove(websocket)
                if not conns:
                    self._connections.pop(user_id, None)
            self._roles.pop(websocket, None)

    async def send_to_user(self, user_id: str, event: str, payload: Dict[str, Any]) -> None:
        async with self._lock:
            targets = list(self._connections.get(user_id, set()))
        await self._send_many(targets, {"event": event, "data": payload})

    async def send_to_role(self, role: str, event: str, payload: Dict[str, Any]) -> None:
        async with self._lock:
            targets: List[WebSocket] = [
                ws for ws, ws_role in self._roles.items() if ws_role == role
            ]
        await self._send_many(targets, {"event": event, "data": payload})

    async def broadcast_all(self, event: str, payload: Dict[str, Any]) -> None:
        async with self._lock:
            targets: List[WebSocket] = list(self._roles.keys())
        await self._send_many(targets, {"event": event, "data": payload})

    async def _send_many(self, sockets: List[WebSocket], message: Dict[str, Any]) -> None:
        for ws in sockets:
            try:
                await ws.send_json(message)
            except Exception:
                pass


ws_manager = WebSocketManager()
