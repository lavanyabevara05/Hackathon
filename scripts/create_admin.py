"""Create or update an Admin user securely from CLI or environment variables."""

from __future__ import annotations

import argparse
import asyncio
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from backend.app.config.security import hash_password
from backend.app.config.settings import get_settings
from backend.app.database.indexes import ensure_indexes
from backend.app.database.mongodb import db_manager, get_database
from backend.app.models.user import build_user_doc, new_id


async def create_admin(name: str, email: str, username: str, password: str) -> None:
    db = await get_database()
    await ensure_indexes(db)
    existing = await db["users"].find_one(
        {"$or": [{"email": email.lower()}, {"username": username.lower()}]}
    )
    if existing:
        print(f"[create_admin] Admin already exists: {existing['username']} ({existing['email']})")
    else:
        doc = build_user_doc(
            user_id=new_id("ADM"),
            name=name,
            email=email,
            username=username,
            password_hash=hash_password(password),
            role="admin",
            assigned_location="Command Control Room",
            is_active=True,
        )
        await db["users"].insert_one(doc)
        print(f"[create_admin] Created admin {doc['username']} ({doc['user_id']})")
    await db_manager.close()


if __name__ == "__main__":
    cfg = get_settings()
    parser = argparse.ArgumentParser(description="Create a Pushkaralu Sahayak Admin account.")
    parser.add_argument("--name", default=cfg.SEED_ADMIN_NAME)
    parser.add_argument("--email", default=cfg.SEED_ADMIN_EMAIL)
    parser.add_argument("--username", default=cfg.SEED_ADMIN_USERNAME)
    parser.add_argument("--password", default=cfg.SEED_ADMIN_PASSWORD)
    args = parser.parse_args()
    asyncio.run(create_admin(args.name, args.email, args.username, args.password))
