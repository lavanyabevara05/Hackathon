"""MongoDB Motor connection with automatic JSON-persisted fallback when MongoDB daemon is offline."""

from __future__ import annotations

import asyncio
import copy
import json
import os
import re
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

from motor.motor_asyncio import AsyncIOMotorClient

from backend.app.config.settings import BACKEND_DIR, get_settings

REQUIRED_COLLECTIONS = [
    "users",
    "knowledge_base",
    "emergency_services",
    "conversations",
    "helpdesk_tickets",
    "notifications",
    "announcements",
    "audio_files",
    "activity_logs",
    "locations",
    "system_settings",
]


def _serialize_value(val: Any) -> Any:
    if isinstance(val, datetime):
        return val.isoformat()
    if isinstance(val, dict):
        return {k: _serialize_value(v) for k, v in val.items()}
    if isinstance(val, list):
        return [_serialize_value(v) for v in val]
    return val


def _match_condition(doc_val: Any, cond: Any) -> bool:
    if isinstance(cond, dict):
        for op, target in cond.items():
            if op == "$regex":
                flags = re.IGNORECASE if "i" in str(cond.get("$options", "")) else 0
                if isinstance(doc_val, list):
                    if not any(re.search(target, str(x), flags) for x in doc_val):
                        return False
                elif not re.search(target, str(doc_val or ""), flags):
                    return False
            elif op == "$options":
                continue
            elif op == "$in":
                if isinstance(doc_val, list):
                    if not any(x in target for x in doc_val):
                        return False
                elif doc_val not in target:
                    return False
            elif op == "$ne":
                if doc_val == target:
                    return False
            elif op == "$gte":
                if doc_val is None or str(doc_val) < str(_serialize_value(target)):
                    return False
            elif op == "$lte":
                if doc_val is None or str(doc_val) > str(_serialize_value(target)):
                    return False
        return True
    if isinstance(doc_val, list):
        return cond in doc_val or doc_val == cond
    return doc_val == cond


def _matches_filter(doc: Dict[str, Any], filt: Optional[Dict[str, Any]]) -> bool:
    if not filt:
        return True
    for key, val in filt.items():
        if key == "$or":
            if not any(_matches_filter(doc, sub) for sub in val):
                return False
        elif key == "$and":
            if not all(_matches_filter(doc, sub) for sub in val):
                return False
        else:
            if not _match_condition(doc.get(key), val):
                return False
    return True


class _InsertOneResult:
    def __init__(self, inserted_id: Any) -> None:
        self.inserted_id = inserted_id


class _UpdateResult:
    def __init__(self, matched_count: int, modified_count: int) -> None:
        self.matched_count = matched_count
        self.modified_count = modified_count


class _DeleteResult:
    def __init__(self, deleted_count: int) -> None:
        self.deleted_count = deleted_count


class LocalCursor:
    def __init__(self, docs: List[Dict[str, Any]]) -> None:
        self._docs = docs
        self._skip = 0
        self._limit: Optional[int] = None

    def sort(self, key_or_list: Any, direction: int = -1) -> "LocalCursor":
        if isinstance(key_or_list, list):
            for field, dir_val in reversed(key_or_list):
                self._docs.sort(key=lambda d: str(d.get(field) or ""), reverse=(dir_val == -1))
        else:
            self._docs.sort(key=lambda d: str(d.get(key_or_list) or ""), reverse=(direction == -1))
        return self

    def skip(self, n: int) -> "LocalCursor":
        self._skip = max(0, n)
        return self

    def limit(self, n: int) -> "LocalCursor":
        self._limit = n if n and n > 0 else None
        return self

    async def to_list(self, length: Optional[int] = None) -> List[Dict[str, Any]]:
        sliced = self._docs[self._skip :]
        cap = self._limit if self._limit is not None else length
        if cap is not None:
            sliced = sliced[:cap]
        return [copy.deepcopy(d) for d in sliced]


class LocalCollection:
    def __init__(self, name: str, db: "LocalDatabase") -> None:
        self.name = name
        self._db = db

    async def create_index(self, *args: Any, **kwargs: Any) -> str:
        return f"local_idx_{self.name}"

    async def find_one(self, filt: Optional[Dict[str, Any]] = None) -> Optional[Dict[str, Any]]:
        for doc in self._db.data[self.name]:
            if _matches_filter(doc, filt):
                return copy.deepcopy(doc)
        return None

    def find(self, filt: Optional[Dict[str, Any]] = None) -> LocalCursor:
        matched = [copy.deepcopy(doc) for doc in self._db.data[self.name] if _matches_filter(doc, filt)]
        return LocalCursor(matched)

    async def count_documents(self, filt: Optional[Dict[str, Any]] = None) -> int:
        return sum(1 for doc in self._db.data[self.name] if _matches_filter(doc, filt))

    async def insert_one(self, doc: Dict[str, Any]) -> _InsertOneResult:
        item = _serialize_value(copy.deepcopy(doc))
        if "_id" not in item:
            item["_id"] = uuid.uuid4().hex
        async with self._db.lock:
            self._db.data[self.name].append(item)
            self._db.save()
        return _InsertOneResult(item["_id"])

    async def update_one(
        self, filt: Dict[str, Any], update: Dict[str, Any], upsert: bool = False
    ) -> _UpdateResult:
        async with self._db.lock:
            for idx, doc in enumerate(self._db.data[self.name]):
                if _matches_filter(doc, filt):
                    if "$set" in update:
                        for k, v in update["$set"].items():
                            doc[k] = _serialize_value(v)
                    if "$inc" in update:
                        for k, v in update["$inc"].items():
                            doc[k] = (doc.get(k) or 0) + v
                    self._db.data[self.name][idx] = doc
                    self._db.save()
                    return _UpdateResult(1, 1)
            if upsert:
                new_doc = copy.deepcopy(filt)
                if "$set" in update:
                    new_doc.update(_serialize_value(update["$set"]))
                if "_id" not in new_doc:
                    new_doc["_id"] = uuid.uuid4().hex
                self._db.data[self.name].append(new_doc)
                self._db.save()
                return _UpdateResult(1, 1)
        return _UpdateResult(0, 0)

    async def update_many(self, filt: Dict[str, Any], update: Dict[str, Any]) -> _UpdateResult:
        matched = 0
        async with self._db.lock:
            for idx, doc in enumerate(self._db.data[self.name]):
                if _matches_filter(doc, filt):
                    matched += 1
                    if "$set" in update:
                        for k, v in update["$set"].items():
                            doc[k] = _serialize_value(v)
                    self._db.data[self.name][idx] = doc
            if matched:
                self._db.save()
        return _UpdateResult(matched, matched)

    async def delete_one(self, filt: Dict[str, Any]) -> _DeleteResult:
        async with self._db.lock:
            for idx, doc in enumerate(self._db.data[self.name]):
                if _matches_filter(doc, filt):
                    self._db.data[self.name].pop(idx)
                    self._db.save()
                    return _DeleteResult(1)
        return _DeleteResult(0)

    async def delete_many(self, filt: Dict[str, Any]) -> _DeleteResult:
        async with self._db.lock:
            before = len(self._db.data[self.name])
            self._db.data[self.name] = [
                doc for doc in self._db.data[self.name] if not _matches_filter(doc, filt)
            ]
            deleted = before - len(self._db.data[self.name])
            if deleted:
                self._db.save()
        return _DeleteResult(deleted)


class LocalDatabase:
    def __init__(self, store_path: Path) -> None:
        self.store_path = store_path
        self.store_path.parent.mkdir(parents=True, exist_ok=True)
        self.lock = asyncio.Lock()
        self.data: Dict[str, List[Dict[str, Any]]] = {col: [] for col in REQUIRED_COLLECTIONS}
        self._load()

    def _load(self) -> None:
        if self.store_path.exists():
            try:
                loaded = json.loads(self.store_path.read_text(encoding="utf-8"))
                for col in REQUIRED_COLLECTIONS:
                    self.data[col] = loaded.get(col, [])
            except Exception:
                pass

    def save(self) -> None:
        self.store_path.write_text(json.dumps(self.data, indent=2, ensure_ascii=False), encoding="utf-8")

    def __getitem__(self, name: str) -> LocalCollection:
        if name not in self.data:
            self.data[name] = []
        return LocalCollection(name, self)

    def __getattr__(self, name: str) -> LocalCollection:
        if name.startswith("_"):
            raise AttributeError(name)
        return self[name]


class DatabaseManager:
    def __init__(self) -> None:
        self.client: Optional[AsyncIOMotorClient] = None
        self.db: Any = None
        self.mode: str = "uninitialized"
        self.last_error: Optional[str] = None

    async def connect(self) -> Any:
        settings = get_settings()
        client = None
        try:
            # Fast pre-check for standard mongodb:// hosts when fallback is allowed
            if settings.USE_LOCAL_DB_FALLBACK and settings.MONGODB_URI.startswith("mongodb://"):
                import socket
                from urllib.parse import urlparse

                parsed = urlparse(settings.MONGODB_URI)
                host = parsed.hostname or "localhost"
                port = parsed.port or 27017
                sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
                sock.settimeout(0.6)
                try:
                    err = sock.connect_ex((host, port))
                    if err != 0:
                        raise ConnectionError(f"MongoDB port {host}:{port} unreachable (err={err})")
                finally:
                    sock.close()

            client = AsyncIOMotorClient(
                settings.MONGODB_URI,
                serverSelectionTimeoutMS=1500,
                connectTimeoutMS=1500,
                socketTimeoutMS=2000,
            )
            await asyncio.wait_for(client.admin.command("ping"), timeout=2.0)
            self.client = client
            self.db = client[settings.MONGODB_DB_NAME]
            self.mode = "mongodb"
            self.last_error = None
            return self.db
        except Exception as exc:
            if client is not None:
                try:
                    client.close()
                except Exception:
                    pass
            self.last_error = str(exc)
            if not settings.USE_LOCAL_DB_FALLBACK:
                raise RuntimeError(f"MongoDB connection failed and fallback disabled: {exc}") from exc
            local_path = Path(os.getenv("LOCAL_DB_PATH") or str(BACKEND_DIR / "data" / "local_db.json"))
            self.db = LocalDatabase(local_path)
            self.mode = "local_json_fallback"
            return self.db

    async def close(self) -> None:
        if self.client is not None:
            self.client.close()
            self.client = None


db_manager = DatabaseManager()


async def get_database() -> Any:
    if db_manager.db is None:
        await db_manager.connect()
    return db_manager.db


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()
