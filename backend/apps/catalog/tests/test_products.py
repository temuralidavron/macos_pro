import pytest

from apps.catalog.models import Brand, Category, Product, ProductVariant


@pytest.fixture
def apple(db):
    return Brand.objects.create(name="Apple", slug="apple")


@pytest.fixture
def phones(db):
    return Category.objects.create(name="Smartfonlar", slug="smartfonlar")


@pytest.mark.django_db
def test_product_list_returns_active_products(client, apple, phones):
    Product.objects.create(
        name="iPhone 16",
        slug="iphone-16",
        brand=apple,
        category=phones,
        price=12000000,
        old_price=13000000,
    )
    Product.objects.create(
        name="Hidden",
        slug="hidden",
        brand=apple,
        category=phones,
        price=1000000,
        is_active=False,
    )

    resp = client.get("/api/products/")

    assert resp.status_code == 200
    data = resp.json()
    assert data["count"] == 1
    item = data["results"][0]
    assert item["name"] == "iPhone 16"
    assert item["brand"] == "Apple"
    assert item["discount_percent"] == 8


@pytest.mark.django_db
def test_product_list_filters_by_category(client, apple, phones):
    laptops = Category.objects.create(name="Noutbuklar", slug="noutbuklar")
    Product.objects.create(name="iPhone 16", slug="iphone-16", brand=apple, category=phones, price=12000000)
    Product.objects.create(name="MacBook", slug="macbook", brand=apple, category=laptops, price=25000000)

    resp = client.get("/api/products/?category=noutbuklar")

    assert resp.status_code == 200
    data = resp.json()
    assert data["count"] == 1
    assert data["results"][0]["name"] == "MacBook"


@pytest.mark.django_db
def test_product_detail_by_slug(client, apple, phones):
    Product.objects.create(name="iPhone 16", slug="iphone-16", brand=apple, category=phones, price=12000000)

    resp = client.get("/api/products/iphone-16/")

    assert resp.status_code == 200
    assert resp.json()["slug"] == "iphone-16"


@pytest.mark.django_db
def test_admin_endpoint_requires_auth(client):
    resp = client.get("/api/admin/products/")
    assert resp.status_code == 401


@pytest.mark.django_db
def test_admin_can_create_product(client, apple, django_user_model):
    django_user_model.objects.create_user("staff", password="pw123456", is_staff=True)
    token = client.post(
        "/api/auth/login/",
        data={"username": "staff", "password": "pw123456"},
        content_type="application/json",
    ).json()["access"]
    category = Category.objects.create(name="Noutbuklar", slug="noutbuklar")
    payload = {
        "name": "MacBook Air",
        "brand": apple.id,
        "category": category.id,
        "price": "15000000",
    }

    resp = client.post(
        "/api/admin/products/",
        data=payload,
        content_type="application/json",
        HTTP_AUTHORIZATION=f"Bearer {token}",
    )

    assert resp.status_code == 201
    body = resp.json()
    assert body["slug"] == "macbook-air"
    assert body["brand_name"] == "Apple"


@pytest.mark.django_db
def test_product_detail_includes_variants(client, apple, phones):
    product = Product.objects.create(
        name="iPhone 16", slug="iphone-16", brand=apple, category=phones, price=12000000
    )
    ProductVariant.objects.create(product=product, storage="128GB", color="Qora", price=12000000, stock=5)
    ProductVariant.objects.create(product=product, storage="256GB", color="Qora", price=13000000, stock=0)

    resp = client.get("/api/products/iphone-16/")

    assert resp.status_code == 200
    data = resp.json()
    assert len(data["variants"]) == 2
    assert data["variants"][0]["label"] == "128GB · Qora"
    assert data["in_stock"] is True
