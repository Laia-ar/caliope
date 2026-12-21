"""
Idempotent migration script to add registration consent fields to users.
"""
import sqlite3
import os
import sys

DB_PATH = os.path.join(os.path.dirname(__file__), '..', 'instance', 'app.db')


def column_exists(cursor, table, column):
    cursor.execute(f"PRAGMA table_info({table})")
    return any(row[1] == column for row in cursor.fetchall())


def migrate():
    if not os.path.exists(DB_PATH):
        print(f"Database not found at {DB_PATH}")
        sys.exit(1)

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    columns = {
        "wants_caliope_news": "BOOLEAN NOT NULL DEFAULT 0",
        "wants_laia_news": "BOOLEAN NOT NULL DEFAULT 0",
        "terms_accepted_at": "DATETIME",
    }

    for column, definition in columns.items():
        if not column_exists(cursor, "users", column):
            print(f"Adding column '{column}' to 'users'...")
            cursor.execute(f"ALTER TABLE users ADD COLUMN {column} {definition}")
        else:
            print(f"Column '{column}' already exists in 'users', skipping.")

    conn.commit()
    conn.close()
    print("Migration 006 completed successfully.")


if __name__ == "__main__":
    migrate()
