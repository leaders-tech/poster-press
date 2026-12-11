"""Handle the JSON endpoints: health check, save a poster, and load a saved poster.

Edit this file when app endpoints change.
Copy the route pattern here when you add another endpoint group backed by backend/db code.
"""

from __future__ import annotations

import re
from typing import Any

from aiohttp import web

from backend.app_keys import DB
from backend.db.posters import create_poster, get_poster
from backend.http.json_api import AppError, ok, read_json

COLOR_RE = re.compile(r"^#[0-9a-fA-F]{6}$")
MAX_TEXTS = 20
MAX_TEXT_LENGTH = 200
MAX_SHAPES = 20
FORMATS = {"portrait", "story", "square", "landscape", "banner"}


def bad(message: str) -> AppError:
    return AppError(400, "bad_request", message)


def is_number(value: Any) -> bool:
    return isinstance(value, (int, float)) and not isinstance(value, bool)


def clean_poster(raw: Any) -> dict[str, Any]:
    """Check the poster the browser sent and keep only the fields we know."""
    if not isinstance(raw, dict):
        raise bad("Poster must be an object.")
    poster: dict[str, Any] = {}
    for key in ("bg", "fg", "accent"):
        value = raw.get(key)
        if not isinstance(value, str) or not COLOR_RE.match(value):
            raise bad(f"Poster {key} must be a color like #ff8800.")
        poster[key] = value
    pattern = raw.get("pattern")
    if not isinstance(pattern, str) or len(pattern) > 20:
        raise bad("Poster pattern must be a short name.")
    poster["pattern"] = pattern

    texts = raw.get("texts")
    if not isinstance(texts, list) or not texts or len(texts) > MAX_TEXTS:
        raise bad(f"Poster needs between 1 and {MAX_TEXTS} texts.")
    poster["texts"] = []
    for item in texts:
        if not isinstance(item, dict):
            raise bad("Each text must be an object.")
        text = item.get("text")
        if not isinstance(text, str) or len(text) > MAX_TEXT_LENGTH:
            raise bad(f"Each text must be at most {MAX_TEXT_LENGTH} characters.")
        for key in ("x", "y", "size"):
            if not is_number(item.get(key)) or not 0 <= item[key] <= 100:
                raise bad(f"Text {key} must be a number from 0 to 100.")
        for key in ("id", "font", "role"):
            if not isinstance(item.get(key), str) or len(item[key]) > 40:
                raise bad(f"Text {key} must be a short string.")
        if item.get("color") not in ("fg", "accent"):
            raise bad("Text color must be fg or accent.")
        align = item.get("align", "center")
        if align not in ("left", "center", "right"):
            raise bad("Text align must be left, center, or right.")
        poster["texts"].append({**{key: item[key] for key in ("id", "role", "text", "x", "y", "size", "font", "color")}, "align": align})

    shapes = raw.get("shapes", [])
    if not isinstance(shapes, list) or len(shapes) > MAX_SHAPES:
        raise bad(f"Poster can have at most {MAX_SHAPES} shapes.")
    poster["shapes"] = []
    for item in shapes:
        if not isinstance(item, dict):
            raise bad("Each shape must be an object.")
        for key in ("x", "y", "size"):
            if not is_number(item.get(key)) or not 0 <= item[key] <= 100:
                raise bad(f"Shape {key} must be a number from 0 to 100.")
        for key in ("id", "kind"):
            if not isinstance(item.get(key), str) or len(item[key]) > 40:
                raise bad(f"Shape {key} must be a short string.")
        if item.get("color") not in ("fg", "accent"):
            raise bad("Shape color must be fg or accent.")
        height = item.get("h", item["size"])
        if not is_number(height) or not 0 <= height <= 200:
            raise bad("Shape h must be a number from 0 to 200.")
        front = item.get("front", False)
        if not isinstance(front, bool):
            raise bad("Shape front must be true or false.")
        poster["shapes"].append({**{key: item[key] for key in ("id", "kind", "x", "y", "size", "color")}, "h": height, "front": front})

    poster_format = raw.get("format", "portrait")
    if poster_format not in FORMATS:
        raise bad("Unknown poster size.")
    poster["format"] = poster_format

    if not any(item["role"] == "headline" and item["text"].strip() for item in poster["texts"]):
        raise bad("Write a headline first.")
    return poster


async def health(request: web.Request) -> web.Response:
    return ok({"status": "ok"})


async def posters_save(request: web.Request) -> web.Response:
    # No login and no cookies here, so anyone may save a poster from any page.
    payload = await read_json(request)
    poster = clean_poster(payload.get("poster"))
    poster_id = await create_poster(request.app[DB], poster)
    return ok({"id": poster_id})


async def posters_get(request: web.Request) -> web.Response:
    payload = await read_json(request)
    poster_id = payload.get("id")
    if not isinstance(poster_id, str) or not poster_id:
        raise bad("Poster id is required.")
    poster = await get_poster(request.app[DB], poster_id)
    if poster is None:
        raise AppError(404, "not_found", "This poster does not exist.")
    return ok({"poster": poster})


def setup_api_routes(app: web.Application) -> None:
    app.router.add_get("/api/health", health)
    app.router.add_post("/api/posters/save", posters_save)
    app.router.add_post("/api/posters/get", posters_get)
