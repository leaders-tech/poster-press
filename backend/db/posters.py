"""Save and load posters in the posters table.

Edit this file when the posters table or poster queries change.
Copy this file as a starting point when you add queries for another table.
"""

from __future__ import annotations

import json
import secrets
from typing import Any

import aiosqlite

from backend.db.connection import utc_now_text


def new_poster_id() -> str:
    # A short random id like "k3J9xQ2a". Hard to guess, easy to share in a link.
    return secrets.token_urlsafe(6)


async def create_poster(db: aiosqlite.Connection, poster: dict[str, Any]) -> str:
    poster_id = new_poster_id()
    await db.execute(
        "INSERT INTO posters (id, data, created_at) VALUES (?, ?, ?)",
        (poster_id, json.dumps(poster), utc_now_text()),
    )
    await db.commit()
    return poster_id


async def get_poster(db: aiosqlite.Connection, poster_id: str) -> dict[str, Any] | None:
    cursor = await db.execute("SELECT data FROM posters WHERE id = ?", (poster_id,))
    row = await cursor.fetchone()
    if row is None:
        return None
    return json.loads(row["data"])
