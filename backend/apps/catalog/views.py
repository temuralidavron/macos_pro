from decimal import Decimal, InvalidOperation

from rest_framework.generics import ListAPIView, RetrieveAPIView
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.viewsets import ModelViewSet

from apps.catalog.models import Brand, Category, Product
from apps.catalog.serializers import (
    AdminProductSerializer,
    BrandSerializer,
    CategorySerializer,
    ProductDetailSerializer,
    ProductSerializer,
)

ORDERING_MAP = {
    "price": "price",
    "-price": "-price",
    "new": "-created_at",
    "name": "name",
}


def _to_decimal(value):
    try:
        return Decimal(value)
    except (InvalidOperation, TypeError):
        return None


class ProductListView(ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = ProductSerializer

    def get_queryset(self):
        qs = (
            Product.objects.filter(is_active=True)
            .select_related("brand", "category")
            .prefetch_related("variants")
        )
        params = self.request.query_params

        category = params.get("category")
        brand = params.get("brand")
        search = params.get("q")
        min_price = _to_decimal(params.get("min_price"))
        max_price = _to_decimal(params.get("max_price"))
        ordering = params.get("ordering")

        if category:
            qs = qs.filter(category__slug=category)
        if brand:
            qs = qs.filter(brand__slug=brand)
        if search:
            qs = qs.filter(name__icontains=search)
        if min_price is not None:
            qs = qs.filter(price__gte=min_price)
        if max_price is not None:
            qs = qs.filter(price__lte=max_price)

        return qs.order_by(ORDERING_MAP.get(ordering, "-created_at"))


class ProductDetailView(RetrieveAPIView):
    permission_classes = [AllowAny]
    serializer_class = ProductDetailSerializer
    lookup_field = "slug"
    queryset = (
        Product.objects.filter(is_active=True)
        .select_related("brand", "category")
        .prefetch_related("variants")
    )


class CategoryListView(ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = CategorySerializer
    pagination_class = None
    queryset = Category.objects.order_by("name")


class BrandListView(ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = BrandSerializer
    pagination_class = None
    queryset = Brand.objects.order_by("name")


class AdminProductViewSet(ModelViewSet):
    permission_classes = [IsAdminUser]
    serializer_class = AdminProductSerializer
    queryset = Product.objects.select_related("brand", "category").order_by("-created_at")
