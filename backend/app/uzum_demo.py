"""Local, read-only seller-price monitor for the configured NarxRadar demo."""
from datetime import datetime, timezone
import os
from pathlib import Path
import re
import sqlite3
import threading
import time

import httpx
from fastapi import APIRouter
from fastapi.responses import FileResponse

router = APIRouter()
ROOT = Path(__file__).resolve().parents[2]
PRODUCT = 3447114
SKU = "TISHOTKA2026"
COLORS = {"oq": {"oq", "white", "белый", "белая"},
          "qora": {"qora", "black", "черный", "черная"}}
lock = threading.Lock()
last_attempt = float("-inf")
last_error = ""


def words(value):
    return set(re.findall(r"[^\W_]+", str(value or "").casefold().replace("ё", "е")))


def variant_prices(product):
    if product.get("productId") != PRODUCT:
        raise ValueError("Mahsulot ID mos kelmadi.")
    rows = product.get("skuList") or []
    parent_match = SKU.lower() in words(product.get("skuTitle"))
    result = {}
    for row in rows:
        if row.get("archived") or row.get("blocked"):
            continue
        labels = " ".join(str(row.get(k) or "") for k in ("article", "skuTitle", "skuFullTitle"))
        if not parent_match and SKU.lower() not in words(labels):
            continue
        tags = words(row.get("characteristics")) | words(labels)
        matched = [color for color, names in COLORS.items() if names & tags]
        price = row.get("price")
        if len(matched) != 1 or type(price) is not int or price <= 0:
            continue
        color = matched[0]
        if color in result:
            raise ValueError("Bir rang uçun bir neçta SKU topildi.")
        result[color] = price
    if result.keys() != COLORS.keys():
        raise ValueError("Mahsulot topildi, lekin oq va qora SKU narxlarini aniq ajratib bölmadi.")
    return result


def fetch_prices():
    token = os.environ.get("UZUM_SELLER_TOKEN", "").strip()
    shop = os.environ.get("UZUM_SHOP_ID", "").strip()
    if not token or not shop.isdecimal():
        raise ValueError("Ulanish uçun demo.py --uzum bilan dökon ID va API kalitini kiriting.")
    with httpx.Client(base_url="https://api-seller.uzum.uz/api/seller-openapi/",
                      headers={"Authorization": token}, timeout=12) as client:
        page = 0
        while True:
            res = client.get(f"v1/product/shop/{shop}", params={"page": page, "size": 50,"sortBy":"ID","order":"ASC"})
            res.raise_for_status()
            data = res.json()
            rows = data["productList"]
            for product in rows:
                if product["productId"] == PRODUCT:
                    return variant_prices(product)
            page += 1
            if not rows or page * 50 >= data["totalProductsAmount"]:
                raise ValueError("Bu dökonda 3447114 ID bilan mahsulot topilmadi.")


@router.get("/uzum")
def page():
    return FileResponse(ROOT / "backend/app/uzum.html")


@router.get("/api/uzum/TISHOTKA2026")
def prices():
    global last_attempt, last_error
    with lock:
        folder = ROOT / ".demo"
        folder.mkdir(exist_ok=True)
        with sqlite3.connect(folder / "uzum-prices.db") as db:
            db.execute("CREATE TABLE IF NOT EXISTS observations (id INTEGER PRIMARY KEY, color TEXT, price INTEGER, seen TEXT)")
            db.execute("CREATE TABLE IF NOT EXISTS checks (id INTEGER PRIMARY KEY, seen TEXT)")
            if time.monotonic() - last_attempt >= 60:
                try:
                    latest = fetch_prices()
                    stamp = datetime.now(timezone.utc).isoformat(timespec="seconds")
                    for color, price in latest.items():
                        prior = db.execute("SELECT price FROM observations WHERE color=? ORDER BY id DESC LIMIT 1",(color,)).fetchone()
                        if prior != (price,):
                            db.execute("INSERT INTO observations(color,price,seen) VALUES(?,?,?)",(color,price,stamp))
                    db.execute("INSERT OR REPLACE INTO checks VALUES(1,?)",(stamp,))
                    last_error = ""
                except httpx.HTTPStatusError as e:
                    last_error = f"Uzum javobi HTTP {e.response.status_code}. Ulanish va kalit ruxsatini tekşiring."
                except (httpx.HTTPError, KeyError, TypeError):
                    last_error = "Uzum javobini olib bölmadi."
                except ValueError as e:
                    last_error = str(e) if type(e) is ValueError else "Uzum yaroqli javob qaytarmadi."
                finally:
                    last_attempt = time.monotonic()
            checked = db.execute("SELECT seen FROM checks WHERE id=1").fetchone()
            return {"sku":SKU, "error":last_error,"checked":checked[0] if checked else None,
                    "variants":{c:[{"price":p,"time":t} for p,t in db.execute(
                        "SELECT price,seen FROM observations WHERE color=? ORDER BY id DESC LIMIT 20",(c,))] for c in COLORS}}
