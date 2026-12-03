from uuid import uuid4

from test_admin_auth import full_login


def test_three_offers_and_one_daily_point(client):
    products = client.get("/api/v1/products").json()
    assert len(products) >= 6
    product = client.get(f"/api/v1/products/{products[0]['id']}").json()
    assert len({offer["store"] for offer in product["offers"]}) >= 3
    assert product["best_price"] == min(offer["price"] for offer in product["offers"])
    dates = [record["recorded_at"] for record in product["price_history"]]
    assert len(dates) == 31
    assert dates == sorted(set(dates))


def test_price_drop_reaches_owner_once(client):
    user = client.post("/api/v1/auth/register", json={"email": f"demo-{uuid4()}@example.uz",
                       "full_name": "Demo User", "password": "DemoPrice123"}).json()
    headers = {"Authorization": "Bearer " + user["access_token"]}
    verified, _ = full_login(client)
    admin = {"Authorization": "Bearer " + verified.json()["access_token"]}
    product = client.get("/api/v1/products").json()[0]
    offer = product["offers"][0]
    target = int(offer["price"]) - 100
    alert = client.post("/api/v1/alerts", headers=headers, json={"product_id":product["id"], "target_price":target}).json()
    assert alert["is_active"]
    url = f"/api/v1/admin/offers/{offer['id']}/price"
    for _ in range(2):
        assert client.patch(url, params={"price": target}, headers=admin).status_code == 200
    assert client.get("/api/v1/alerts", headers=headers).json()[0]["is_active"] is False
    notices = client.get("/api/v1/notifications", headers=headers).json()
    assert len(notices) == 1 and product["name"] in notices[0]["body"]
    assert client.patch(f"/api/v1/notifications/{notices[0]['id']}/read", headers=headers).json()["read"]
    assert client.delete(f"/api/v1/alerts/{alert['id']}", headers=headers).status_code == 200
    assert client.get("/api/v1/alerts", headers=headers).json() == []
    assert client.patch(url, params={"price": offer["price"]}, headers=admin).status_code == 200
