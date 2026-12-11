"""Serve the built frontend (index.html, JS, CSS, icons) from the backend in production.

Edit this file when the way the backend serves frontend files changes.
Do not copy this file. There is only one built frontend to serve.
"""

from __future__ import annotations

from pathlib import Path

from aiohttp import web


def setup_static_routes(app: web.Application, static_dir: Path) -> None:
    root = static_dir.resolve()
    index = root / "index.html"

    async def serve(request: web.Request) -> web.StreamResponse:
        tail = request.match_info["tail"]
        if tail.startswith("api/") or tail == "api":
            raise web.HTTPNotFound()
        file = (root / tail).resolve()
        if tail and file.is_file() and file.is_relative_to(root):
            return web.FileResponse(file)
        # Unknown paths like /make or /p/abc are React pages, so send the app page.
        return web.FileResponse(index, headers={"Cache-Control": "no-cache"})

    app.router.add_get("/{tail:.*}", serve)
