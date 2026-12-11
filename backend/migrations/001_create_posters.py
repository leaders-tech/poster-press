"""Create the posters table. Each row keeps one saved poster as JSON text.

Edit this file only if this migration has not been used yet.
Create a new migration file instead when you need another schema change.
"""

from yoyo import step

steps = [
    step(
        """
        CREATE TABLE posters (
            id TEXT PRIMARY KEY,
            data TEXT NOT NULL,
            created_at TEXT NOT NULL
        ) STRICT
        """,
        "DROP TABLE posters",
    )
]
