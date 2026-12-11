"""Test startup paths and production settings.

Edit when startup or environment validation changes. Copy for another startup rule.
"""

from dataclasses import replace

import pytest

from backend.config import validate_settings
from backend.main import create_app, on_cleanup, on_startup


def test_prod_requires_https(test_settings) -> None:
    with pytest.raises(ValueError, match="https"):
        validate_settings(replace(test_settings, mode="prod"))


def test_prod_with_https_is_accepted(test_settings) -> None:
    validate_settings(replace(test_settings, mode="prod", frontend_origin="https://school.example"))


def test_unknown_mode_is_rejected(test_settings) -> None:
    with pytest.raises(ValueError, match="APP_MODE"):
        validate_settings(replace(test_settings, mode="production"))


@pytest.mark.asyncio
async def test_prod_starts_with_nested_database(test_settings, tmp_path) -> None:
    settings = replace(test_settings, mode="prod", db_path=tmp_path / "new" / "nested" / "app.sqlite3", frontend_origin="https://school.example")
    app = create_app(settings)
    try:
        await on_startup(app)
        assert settings.db_path.exists()
    finally:
        await on_cleanup(app)


@pytest.mark.asyncio
async def test_backend_serves_the_built_frontend(aiohttp_client, test_settings, tmp_path) -> None:
    static = tmp_path / "static"
    (static / "assets").mkdir(parents=True)
    (static / "index.html").write_text("<h1>Poster Press</h1>")
    (static / "assets" / "app.js").write_text("console.log(1)")
    client = await aiohttp_client(create_app(replace(test_settings, static_dir=static)))
    assert "Poster Press" in await (await client.get("/p/abc123")).text()
    assert "console.log" in await (await client.get("/assets/app.js")).text()
    assert (await client.get("/api/health")).status == 200
    assert (await client.get("/api/nope")).status == 404
    assert "Poster Press" in await (await client.get("/../etc/passwd")).text()
