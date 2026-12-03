"""Run the NarxRadar local demo with Python 3.11+."""
import argparse
import hashlib
import os
from pathlib import Path
import secrets
import subprocess
import sys
import venv

ROOT = Path(__file__).resolve().parent
STATE = ROOT / ".demo"
BACKEND = ROOT / "backend"


def main():
    parser = argparse.ArgumentParser(description="NarxRadar AI lokal demo")
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--admin", metavar="EMAIL", help="Administrator yaratish yoki mavjud hisobga admin rolini berish")
    parser.add_argument("--uzum", action="store_true", help="Uzum seller API bilan lokal demo")
    args = parser.parse_args()
    if args.uzum:
        import getpass
        if not os.environ.get("UZUM_SHOP_ID"):
            os.environ["UZUM_SHOP_ID"] = input("Uzum dökon ID: ").strip()
        if not os.environ.get("UZUM_SELLER_TOKEN"):
            os.environ["UZUM_SELLER_TOKEN"] = getpass.getpass("Uzum seller API kaliti (yashirin): ").strip()
        print(f"Uzum narxlari: http://127.0.0.1:{args.port}/uzum", flush=True)
    if sys.version_info < (3, 11):
        parser.exit(1, "Python 3.11 yoki undan yangi versiya kerak.\n")
    STATE.mkdir(exist_ok=True)
    envdir = STATE / "venv"
    python = envdir / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
    if not python.exists():
        venv.create(envdir, with_pip=True)
    requirements = BACKEND / "requirements.txt"
    fingerprint = hashlib.sha256(requirements.read_bytes()).hexdigest()
    marker = envdir / "requirements.sha256"
    if not marker.exists() or marker.read_text() != fingerprint:
        subprocess.run([python, "-m", "pip", "install", "-r", requirements], check=True)
        marker.write_text(fingerprint)
    secret = STATE / "secret"
    if not secret.exists():
        try:
            with open(os.open(secret, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "w") as f:
                f.write(secrets.token_urlsafe(48))
        except FileExistsError:
            pass
    origin = f"http://127.0.0.1:{args.port}"
    env = dict(os.environ, DATABASE_URL="sqlite:///" + (STATE / "narxradar.db").as_posix(),
               ENVIRONMENT="development", SECRET_KEY=secret.read_text(), ADMIN_ORIGIN=origin,
               CORS_ORIGINS=f"{origin},http://localhost:{args.port}", REDIS_URL="redis://127.0.0.1:1/0",
               FIRST_ADMIN_EMAIL="", FIRST_ADMIN_PASSWORD="", COOKIE_SECURE="false", DEMO_EXCHANGE_RATE="12500")
    def run(*command):
        subprocess.run([str(python), "-m", *command], env=env, cwd=BACKEND, check=True)
    run("alembic", "upgrade", "head")
    if args.admin:
        run("app.cli", "create-admin", "--email", args.admin)
        return
    print(f"Katalog: {origin}/\nAdmin: {origin}/admin/\nTo‘xtatish: Ctrl+C", flush=True)
    run("uvicorn", "app.demo:app", "--host", "127.0.0.1", "--port", str(args.port))


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        pass
    except subprocess.CalledProcessError as exc:
        sys.exit(exc.returncode)
