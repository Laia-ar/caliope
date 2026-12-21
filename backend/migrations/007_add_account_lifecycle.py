"""
Idempotent migration: email verification and trial reminder fields.
"""
import sqlite3
import os
import sys

DB_PATH = os.path.join(os.path.dirname(__file__), '..', 'instance', 'app.db')


def column_exists(cursor, table, column):
    cursor.execute(f"PRAGMA table_info({table})")
    return any(row[1] == column for row in cursor.fetchall())


def table_exists(cursor, table):
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name=?", (table,))
    return cursor.fetchone() is not None


def migrate():
    if not os.path.exists(DB_PATH):
        print(f"Database not found at {DB_PATH}")
        sys.exit(1)

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    if not column_exists(cursor, "users", "email_verified_at"):
        print("Adding column 'email_verified_at' to 'users'...")
        cursor.execute("ALTER TABLE users ADD COLUMN email_verified_at DATETIME")
        cursor.execute(
            "UPDATE users SET email_verified_at = COALESCE(created_at, CURRENT_TIMESTAMP)"
        )
    else:
        print("Column 'email_verified_at' already exists in 'users', skipping.")

    if not column_exists(cursor, "users", "trial_reminder_sent_at"):
        print("Adding column 'trial_reminder_sent_at' to 'users'...")
        cursor.execute("ALTER TABLE users ADD COLUMN trial_reminder_sent_at DATETIME")
    else:
        print("Column 'trial_reminder_sent_at' already exists in 'users', skipping.")

    if not table_exists(cursor, "email_verification_tokens"):
        print("Creating table 'email_verification_tokens'...")
        cursor.execute("""
            CREATE TABLE email_verification_tokens (
                id INTEGER PRIMARY KEY,
                user_id INTEGER NOT NULL,
                token_hash VARCHAR(64) NOT NULL UNIQUE,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                expires_at DATETIME NOT NULL,
                used_at DATETIME,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        """)
    else:
        print("Table 'email_verification_tokens' already exists, skipping.")

    cursor.execute(
        "CREATE UNIQUE INDEX IF NOT EXISTS ix_email_verification_tokens_token_hash "
        "ON email_verification_tokens (token_hash)"
    )

    conn.commit()
    conn.close()
    print("Migration 007 completed successfully.")


if __name__ == "__main__":
    migrate()
