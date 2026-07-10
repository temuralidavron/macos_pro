from decimal import Decimal

from django.core.management.base import BaseCommand
from django.utils.text import slugify

from apps.catalog.models import Brand, Category, Product, ProductVariant

PRODUCTS = [
    ("iPhone 16 Pro 256GB", "Apple", "Smartfonlar", 16990000, 18500000, "iphone-16-pro.webp"),
    ("iPhone 16 128GB", "Apple", "Smartfonlar", 12490000, 13200000, "iphone-16.webp"),
    ("iPhone SE 2024", "Apple", "Smartfonlar", 6990000, None, "iphone-se.webp"),
    ("MacBook Pro 14 M4", "Apple", "Noutbuklar", 27990000, None, "macbook-pro-14.webp"),
    ("iPad Mini 2024", "Apple", "Planshetlar", 8990000, 9500000, "ipad-mini.webp"),
    ("Samsung Galaxy Tab S8+", "Samsung", "Planshetlar", 11500000, 12200000, "galaxy-tab-s8.webp"),
    ("AirPods Pro 2", "Apple", "Quloqchinlar", 3290000, 3600000, "airpods-pro.webp"),
    ("AirPods Max", "Apple", "Quloqchinlar", 6900000, None, "airpods-max.webp"),
    ("Apple Watch Series 10", "Apple", "Soatlar", 5490000, None, "apple-watch.webp"),
    ("Dell XPS 13", "Dell", "Noutbuklar", 14900000, 16000000, "dell-xps-13.webp"),
]

STORAGE_CATEGORIES = {"Smartfonlar", "Noutbuklar", "Planshetlar"}


class Command(BaseCommand):
    help = "Seed the catalog with sample products and variants"

    def handle(self, *args, **options):
        Product.objects.all().delete()

        variant_count = 0
        for name, brand_name, category_name, price, old_price, image in PRODUCTS:
            brand, _ = Brand.objects.get_or_create(
                slug=slugify(brand_name), defaults={"name": brand_name}
            )
            category, _ = Category.objects.get_or_create(
                slug=slugify(category_name), defaults={"name": category_name}
            )
            product = Product.objects.create(
                name=name,
                slug=slugify(name),
                brand=brand,
                category=category,
                price=price,
                old_price=old_price,
                image=f"/products/{image}",
            )

            base = Decimal(price)
            if category_name in STORAGE_CATEGORIES:
                specs = [
                    ("128GB", "Qora", base, 7),
                    ("256GB", "Qora", (base * Decimal("1.12")).quantize(Decimal("1")), 4),
                    ("256GB", "Kumush", (base * Decimal("1.12")).quantize(Decimal("1")), 0),
                ]
            else:
                specs = [
                    ("", "Qora", base, 9),
                    ("", "Oq", base, 5),
                ]

            for index, (storage, color, vprice, stock) in enumerate(specs):
                ProductVariant.objects.create(
                    product=product,
                    storage=storage,
                    color=color,
                    price=vprice,
                    old_price=old_price if index == 0 else None,
                    stock=stock,
                    sku=f"{product.slug}-{index + 1}",
                )
                variant_count += 1

        self.stdout.write(
            self.style.SUCCESS(f"Seeded {len(PRODUCTS)} products, {variant_count} variants")
        )
