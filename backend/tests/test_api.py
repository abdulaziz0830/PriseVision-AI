from uuid import uuid4


def test_public_catalog_and_product_detail(client):
    products = client.get('/api/v1/products')
    assert products.status_code == 200
    assert len(products.json()) >= 2
    product_id = products.json()[0]['id']
    detail = client.get(f'/api/v1/products/{product_id}')
    assert detail.status_code == 200
    assert 'offers' in detail.json()
    assert 'price_history' in detail.json()


def test_registration_favorites_and_price_alerts(client):
    email = f"tester-{uuid4().hex[:10]}@example.com"
    registration = client.post('/api/v1/auth/register', json={'email': email, 'full_name': 'Test User', 'password': 'StrongPass123'})
    assert registration.status_code == 201
    assert registration.json()['user']['roles'] == ['USER']
    headers = {'Authorization': f"Bearer {registration.json()['access_token']}"}
    assert client.post('/api/v1/favorites/1', headers=headers).status_code == 200
    favorites = client.get('/api/v1/favorites', headers=headers)
    assert favorites.status_code == 200 and len(favorites.json()) == 1
    alert = client.post('/api/v1/alerts', headers=headers, json={'product_id': 1, 'target_price': 5000000, 'currency': 'UZS'})
    assert alert.status_code == 201
    assert client.get('/api/v1/alerts', headers=headers).json()[0]['target_price'] == 5000000
