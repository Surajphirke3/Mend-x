"""Add procedure_list to chunk_type_enum

Revision ID: 002
Revises: 001
Create Date: 2026-12-10 00:00:00.000000
"""
from __future__ import annotations

from alembic import op

revision = "002"
down_revision = "001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    """Safely add 'procedure_list' to chunk_type_enum without altering existing rows."""
    # Use autocommit block for compatibility with all PostgreSQL versions (11–16+)
    with op.get_context().autocommit_block():
        op.execute("ALTER TYPE chunk_type_enum ADD VALUE IF NOT EXISTS 'procedure_list'")


def downgrade() -> None:
    """
    PostgreSQL does not support removing individual values from an ENUM type
    without recreating the type and rewriting dependent columns.
    Preserving existing data takes precedence; this migration is forward-only.
    """
    pass
