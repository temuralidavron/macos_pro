import pytest

from apps.catalog.models import Brand, Category, Product
from apps.orders.models import Order


@pytest.fixture
def product(db):
    brand = Brand.objects.create(name="Apple", slug="apple")
    category = Category.objects.create(name="Smartfonlar", slug="smartfonlar")
    return Product.objects.create(
        name="iPhone 16",
        slug="iphone-16",
        brand=brand,
        category=category,
        price=12000000,
    )


@pytest.mark.django_db
def test_create_order_computes_total_from_db(client, product):
    payload = {
        "full_name": "Ali Valiyev",
        "phone": "+998901234567",
        "address": "Toshkent",
        "payment_method": "mock",
        "items": [{"product": product.id, "qty": 2}],
    }

    resp = client.post("/api/orders/", data=payload, content_type="application/json")

    assert resp.status_code == 201
    body = resp.json()
    assert body["number"].startswith("EL")
    assert body["total"] == "24000000.00"
    assert body["status"] == "pending"
    assert body["items"][0]["name"] == "iPhone 16"


@pytest.mark.django_db
def test_pay_marks_order_paid(client, product):
    order = client.post(
        "/api/orders/",
        data={
            "full_name": "Ali",
            "phone": "+998900000000",
            "address": "Toshkent",
            "items": [{"product": product.id, "qty": 1}],
        },
        content_type="application/json",
    ).json()

    resp = client.post(f"/api/orders/{order['number']}/pay/")

    assert resp.status_code == 200
    assert resp.json()["status"] == "paid"
    assert Order.objects.get(number=order["number"]).status == "paid"


@pytest.mark.django_db
def test_admin_orders_requires_auth(client):
    resp = client.get("/api/admin/orders/")
    assert resp.status_code == 401
