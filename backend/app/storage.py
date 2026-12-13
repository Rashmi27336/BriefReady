import json
import os
import sqlite3

from pathlib import Path
from datetime import datetime, timezone
from typing import Any


def _db_path() -> Path:

    raw = os.getenv(
        "DATABASE_PATH",
        "./data/buildready.db"
    )

    path = Path(raw)

    if not path.is_absolute():

        path = (
            Path(__file__).resolve().parents[1]
            / path
        )

    path.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    return path


def connect():

    connection = sqlite3.connect(
        _db_path()
    )

    connection.row_factory = sqlite3.Row

    return connection


def initialize():

    with connect() as db:

        db.execute("""
            CREATE TABLE IF NOT EXISTS projects (

                id INTEGER PRIMARY KEY AUTOINCREMENT,

                title TEXT NOT NULL,

                original_request TEXT NOT NULL,

                analysis_json TEXT NOT NULL,

                created_at TEXT NOT NULL,

                updated_at TEXT NOT NULL
            )
        """)

        db.execute("""
            CREATE TABLE IF NOT EXISTS project_versions (

                id INTEGER PRIMARY KEY AUTOINCREMENT,

                project_id INTEGER NOT NULL,

                title TEXT NOT NULL,

                original_request TEXT NOT NULL,

                analysis_json TEXT NOT NULL,

                version_number INTEGER NOT NULL,

                created_at TEXT NOT NULL,

                FOREIGN KEY(project_id)
                REFERENCES projects(id)
                ON DELETE CASCADE
            )
        """)

        db.execute("""
            CREATE INDEX IF NOT EXISTS
            idx_project_versions_project
            ON project_versions(project_id)
        """)


def _save_version(
    db,
    project_id,
    title,
    original_request,
    analysis,
):

    row = db.execute(
        """
        SELECT COALESCE(MAX(version_number), 0) + 1
        FROM project_versions
        WHERE project_id = ?
        """,
        (project_id,)
    ).fetchone()

    version_number = row[0]

    db.execute(
        """
        INSERT INTO project_versions
        (
            project_id,
            title,
            original_request,
            analysis_json,
            version_number,
            created_at
        )
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (
            project_id,
            title,
            original_request,
            json.dumps(
                analysis,
                ensure_ascii=False
            ),
            version_number,
            datetime.now(timezone.utc).isoformat()
        )
    )


def list_projects() -> list[dict[str, Any]]:

    with connect() as db:

        rows = db.execute(
            """
            SELECT *
            FROM projects
            ORDER BY updated_at DESC
            """
        ).fetchall()

    return [
        _row_to_project(
            row,
            include_request=False
        )
        for row in rows
    ]


def get_project(project_id: int):

    with connect() as db:

        row = db.execute(
            """
            SELECT *
            FROM projects
            WHERE id = ?
            """,
            (project_id,)
        ).fetchone()

    return (
        _row_to_project(
            row,
            include_request=True
        )
        if row else None
    )


def save_project(
    title: str,
    original_request: str,
    analysis: dict[str, Any]
):

    now = datetime.now(
        timezone.utc
    ).isoformat()

    with connect() as db:

        cursor = db.execute(
            """
            INSERT INTO projects
            (
                title,
                original_request,
                analysis_json,
                created_at,
                updated_at
            )
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                title,
                original_request,
                json.dumps(
                    analysis,
                    ensure_ascii=False
                ),
                now,
                now
            )
        )

        project_id = cursor.lastrowid

        _save_version(
            db,
            project_id,
            title,
            original_request,
            analysis
        )

    return get_project(int(project_id))


def update_project(
    project_id: int,
    title: str,
    analysis: dict[str, Any]
):

    now = datetime.now(
        timezone.utc
    ).isoformat()

    with connect() as db:

        existing = db.execute(
            """
            SELECT original_request
            FROM projects
            WHERE id = ?
            """,
            (project_id,)
        ).fetchone()

        if not existing:
            return None

        original_request = existing["original_request"]

        cursor = db.execute(
            """
            UPDATE projects
            SET
                title = ?,
                analysis_json = ?,
                updated_at = ?
            WHERE id = ?
            """,
            (
                title,
                json.dumps(
                    analysis,
                    ensure_ascii=False
                ),
                now,
                project_id
            )
        )

        if cursor.rowcount == 0:
            return None

        _save_version(
            db,
            project_id,
            title,
            original_request,
            analysis
        )

    return get_project(project_id)


def get_versions(project_id: int):

    with connect() as db:

        rows = db.execute(
            """
            SELECT
                id,
                project_id,
                title,
                original_request,
                analysis_json,
                version_number,
                created_at

            FROM project_versions

            WHERE project_id = ?

            ORDER BY version_number DESC
            """,
            (project_id,)
        ).fetchall()

    return [
        {
            "id": row["id"],
            "project_id": row["project_id"],
            "title": row["title"],
            "original_request": row["original_request"],
            "analysis": json.loads(
                row["analysis_json"]
            ),
            "version_number": row["version_number"],
            "created_at": row["created_at"]
        }
        for row in rows
    ]


def delete_project(project_id: int):

    with connect() as db:

        db.execute(
            """
            DELETE FROM project_versions
            WHERE project_id = ?
            """,
            (project_id,)
        )

        cursor = db.execute(
            """
            DELETE FROM projects
            WHERE id = ?
            """,
            (project_id,)
        )

        return cursor.rowcount > 0


def _row_to_project(
    row,
    include_request: bool
):

    data = {

        "id": row["id"],

        "title": row["title"],

        "analysis": json.loads(
            row["analysis_json"]
        ),

        "created_at": row["created_at"],

        "updated_at": row["updated_at"],
    }

    if include_request:

        data["original_request"] = (
            row["original_request"]
        )

    else:

        data["preview"] = (
            row["original_request"][:180]
        )

    return data