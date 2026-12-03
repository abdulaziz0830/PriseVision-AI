"""Admin auth hardening: email_verified_at, lower-case e-mail check, session metadata, MFA verification/recovery columns.

Revision ID: 0002_admin_auth_hardening
Revises: 0001_initial

Idempotent: on a fresh database 0001 already creates the final schema, so every step checks first.
"""
import sqlalchemy as sa
from alembic import op

revision = "0002_admin_auth_hardening"
down_revision = "0001_initial"
branch_labels = None
depends_on = None


def _cols(inspector, table):
    return {c["name"] for c in inspector.get_columns(table)}


def upgrade():
    bind = op.get_bind()
    insp = sa.inspect(bind)
    tz = sa.DateTime(timezone=True)
    if "email_verified_at" not in _cols(insp, "users"):
        op.add_column("users", sa.Column("email_verified_at", tz, nullable=True))
    if "session_metadata" not in _cols(insp, "auth_sessions"):
        op.add_column("auth_sessions", sa.Column("session_metadata", sa.Text(), nullable=False, server_default="{}"))
    mfa_cols = _cols(insp, "user_mfa_methods")
    if "verified_at" not in mfa_cols:
        op.add_column("user_mfa_methods", sa.Column("verified_at", tz, nullable=True))
    if "recovery_metadata" not in mfa_cols:
        op.add_column("user_mfa_methods", sa.Column("recovery_metadata", sa.Text(), nullable=False, server_default="{}"))
    if bind.dialect.name == "postgresql":
        op.execute("UPDATE users SET email = lower(email) WHERE email <> lower(email)")
        existing = {c["name"] for c in insp.get_check_constraints("users")}
        if "ck_users_email_lowercase" not in existing:
            op.create_check_constraint("ck_users_email_lowercase", "users", "email = lower(email)")


def downgrade():
    bind = op.get_bind()
    if bind.dialect.name == "postgresql":
        op.drop_constraint("ck_users_email_lowercase", "users", type_="check")
    op.drop_column("user_mfa_methods", "recovery_metadata")
    op.drop_column("user_mfa_methods", "verified_at")
    op.drop_column("auth_sessions", "session_metadata")
    op.drop_column("users", "email_verified_at")
