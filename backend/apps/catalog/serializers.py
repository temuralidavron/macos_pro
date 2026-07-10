from django.utils.text import slugify
from rest_framework import serializers

from apps.catalog.models import Brand, Category, Product, ProductVariant


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "slug"]


class BrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = Brand
        fields = ["id", "name", "slug"]


class VariantSerializer(serializers.ModelSerializer):
    label = serializers.CharField(read_only=True)
    discount_percent = serializers.SerializerMethodField()

    class Meta:
        model = ProductVariant
        fields = [
            "id",
            "color",
            "storage",
            "sku",
            "price",
            "old_price",
            "stock",
            "label",
            "discount_percent",
        ]

    def get_discount_percent(self, obj):
        if obj.old_price and obj.old_price > obj.price:
            return round((1 - obj.price / obj.old_price) * 100)
        return 0


class ProductSerializer(serializers.ModelSerializer):
    brand = serializers.CharField(source="brand.name", read_only=True)
    category = serializers.CharField(source="category.name", read_only=True)
    discount_percent = serializers.SerializerMethodField()
    in_stock = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "slug",
            "brand",
            "category",
            "price",
            "old_price",
            "discount_percent",
            "in_stock",
            "image",
            "description",
        ]

    def get_discount_percent(self, obj):
        if obj.old_price and obj.old_price > obj.price:
            return round((1 - obj.price / obj.old_price) * 100)
        return 0

    def get_in_stock(self, obj):
        variants = obj.variants.all()
        if variants:
            return any(v.stock > 0 for v in variants)
        return True


class ProductDetailSerializer(ProductSerializer):
    variants = VariantSerializer(many=True, read_only=True)

    class Meta(ProductSerializer.Meta):
        fields = ProductSerializer.Meta.fields + ["variants"]


class AdminProductSerializer(serializers.ModelSerializer):
    brand_name = serializers.CharField(source="brand.name", read_only=True)
    category_name = serializers.CharField(source="category.name", read_only=True)
    discount_percent = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "slug",
            "brand",
            "category",
            "brand_name",
            "category_name",
            "price",
            "old_price",
            "discount_percent",
            "image",
            "description",
            "is_active",
            "created_at",
        ]
        read_only_fields = ["slug", "created_at"]

    def get_discount_percent(self, obj):
        if obj.old_price and obj.old_price > obj.price:
            return round((1 - obj.price / obj.old_price) * 100)
        return 0

    def _unique_slug(self, name):
        base = slugify(name) or "product"
        slug = base
        counter = 2
        qs = Product.objects.all()
        if self.instance is not None:
            qs = qs.exclude(pk=self.instance.pk)
        while qs.filter(slug=slug).exists():
            slug = f"{base}-{counter}"
            counter += 1
        return slug

    def create(self, validated_data):
        validated_data["slug"] = self._unique_slug(validated_data["name"])
        return super().create(validated_data)

    def update(self, instance, validated_data):
        if validated_data.get("name") and validated_data["name"] != instance.name:
            validated_data["slug"] = self._unique_slug(validated_data["name"])
        return super().update(instance, validated_data)
