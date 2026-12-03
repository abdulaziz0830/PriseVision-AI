"""Command line tools.

    python -m app.cli create-admin --email admin@example.uz          # prompts for the password
    python -m app.cli create-admin --email admin@example.uz --password-env ADMIN_PASSWORD_ONCE
"""
import argparse
import getpass
import os
import sys

from app.core.config import settings
from app.db.session import Base, SessionLocal, engine
from app.db.seed import create_admin_user
import app.models.entities  # noqa: F401

MIN_PASSWORD_LENGTH = 12


def _password(args: argparse.Namespace) -> str:
    if args.password_env:
        value = os.environ.get(args.password_env, "")
        if not value:
            sys.exit(f"Environment variable {args.password_env} is empty.")
        return value
    first = getpass.getpass("Admin password: ")
    if first != getpass.getpass("Repeat password: "):
        sys.exit("Passwords do not match.")
    return first


def create_admin(args: argparse.Namespace) -> None:
    password = _password(args)
    if len(password) < MIN_PASSWORD_LENGTH:
        sys.exit(f"Password must be at least {MIN_PASSWORD_LENGTH} characters.")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        user, created = create_admin_user(db, args.email, password, args.name)
        email = user.email
    finally:
        db.close()
    print(("Created" if created else "Promoted existing user to") + f" ADMIN: {email}. TOTP MFA is enrolled on first login.")


def main() -> None:
    parser = argparse.ArgumentParser(prog="app.cli")
    sub = parser.add_subparsers(dest="command", required=True)
    p = sub.add_parser("create-admin", help="Create the first ADMIN account")
    p.add_argument("--email", required=True)
    p.add_argument("--name", default=settings.first_admin_name)
    p.add_argument("--password-env", help="Read the password from this environment variable instead of prompting")
    p.set_defaults(func=create_admin)
    args = parser.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
