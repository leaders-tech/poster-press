"""Test saving and loading posters through the JSON endpoints.

Edit this file when poster routes or poster checks change.
Copy a test pattern here when you add tests for another small feature.
"""

from __future__ import annotations

import pytest


def make_poster(**changes):
    poster = {
        "bg": "#111111",
        "fg": "#ffee00",
        "accent": "#ff3366",
        "pattern": "dots",
        "texts": [
            {"id": "h", "role": "headline", "text": "Big party", "x": 50, "y": 30, "size": 14, "font": "Anton", "color": "fg", "align": "left"},
            {"id": "s", "role": "subtitle", "text": "Friday 6 pm", "x": 50, "y": 60, "size": 5, "font": "Inter", "color": "accent", "align": "center"},
        ],
        "shapes": [{"id": "s1", "kind": "star", "x": 20, "y": 80, "size": 25, "h": 120, "color": "accent", "front": True}],
        "format": "landscape",
    }
    poster.update(changes)
    return poster


@pytest.mark.asyncio
async def test_save_then_load_returns_the_same_poster(client, origin_headers) -> None:
    poster = make_poster()
    save = await client.post("/api/posters/save", json={"poster": poster}, headers=origin_headers)
    assert save.status == 200
    poster_id = (await save.json())["data"]["id"]
    assert len(poster_id) >= 6

    load = await client.post("/api/posters/get", json={"id": poster_id})
    assert load.status == 200
    assert (await load.json())["data"]["poster"] == poster


@pytest.mark.asyncio
async def test_each_save_gets_a_new_link(client, origin_headers) -> None:
    first = await client.post("/api/posters/save", json={"poster": make_poster()}, headers=origin_headers)
    second = await client.post("/api/posters/save", json={"poster": make_poster()}, headers=origin_headers)
    assert (await first.json())["data"]["id"] != (await second.json())["data"]["id"]


@pytest.mark.asyncio
async def test_unknown_fields_are_dropped(client, origin_headers) -> None:
    poster = make_poster(secret="nope")
    poster["texts"][0]["evil"] = "<script>"
    save = await client.post("/api/posters/save", json={"poster": poster}, headers=origin_headers)
    poster_id = (await save.json())["data"]["id"]
    loaded = (await (await client.post("/api/posters/get", json={"id": poster_id})).json())["data"]["poster"]
    assert "secret" not in loaded
    assert "evil" not in loaded["texts"][0]


@pytest.mark.asyncio
async def test_missing_poster_is_404(client) -> None:
    response = await client.post("/api/posters/get", json={"id": "nothing"})
    assert response.status == 404


@pytest.mark.asyncio
@pytest.mark.parametrize(
    "changes",
    [
        {"bg": "red"},
        {"fg": "#12345"},
        {"accent": None},
        {"pattern": 5},
        {"format": "huge"},
        {"texts": [{"id": "h", "role": "headline", "text": "Hi", "x": 50, "y": 50, "size": 10, "font": "Anton", "color": "fg", "align": "middle"}]},
        {"shapes": [{"id": "s", "kind": "star", "x": 50, "y": 50, "size": 10, "h": 300, "color": "fg"}]},
        {"shapes": "star"},
        {"shapes": [{"id": "s", "kind": "star", "x": 500, "y": 50, "size": 10, "color": "fg"}]},
        {"shapes": [{"id": "s", "kind": "star", "x": 50, "y": 50, "size": 10, "color": "pink"}]},
        {"texts": []},
        {"texts": "hello"},
        {"texts": [{"id": "h", "role": "headline", "text": "   ", "x": 50, "y": 50, "size": 10, "font": "Anton", "color": "fg"}]},
        {"texts": [{"id": "h", "role": "headline", "text": "Hi", "x": 150, "y": 50, "size": 10, "font": "Anton", "color": "fg"}]},
        {"texts": [{"id": "h", "role": "headline", "text": "Hi", "x": True, "y": 50, "size": 10, "font": "Anton", "color": "fg"}]},
        {"texts": [{"id": "h", "role": "headline", "text": "Hi", "x": 50, "y": 50, "size": 10, "font": "Anton", "color": "red"}]},
        {"texts": [{"id": "h", "role": "headline", "text": "x" * 201, "x": 50, "y": 50, "size": 10, "font": "Anton", "color": "fg"}]},
    ],
)
async def test_bad_posters_are_rejected(client, origin_headers, changes) -> None:
    response = await client.post("/api/posters/save", json={"poster": make_poster(**changes)}, headers=origin_headers)
    assert response.status == 400


@pytest.mark.asyncio
async def test_old_posters_without_shapes_get_defaults(client) -> None:
    poster = make_poster()
    del poster["shapes"]
    del poster["format"]
    save = await client.post("/api/posters/save", json={"poster": poster})
    poster_id = (await save.json())["data"]["id"]
    loaded = (await (await client.post("/api/posters/get", json={"id": poster_id})).json())["data"]["poster"]
    assert loaded["shapes"] == []
    assert loaded["format"] == "portrait"


@pytest.mark.asyncio
async def test_missing_align_and_height_get_defaults(client) -> None:
    poster = make_poster()
    del poster["texts"][0]["align"]
    del poster["shapes"][0]["h"]
    save = await client.post("/api/posters/save", json={"poster": poster})
    poster_id = (await save.json())["data"]["id"]
    loaded = (await (await client.post("/api/posters/get", json={"id": poster_id})).json())["data"]["poster"]
    assert loaded["texts"][0]["align"] == "center"
    assert loaded["shapes"][0]["h"] == loaded["shapes"][0]["size"]
    assert loaded["shapes"][0]["front"] is True
