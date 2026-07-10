from rest_framework.routers import SimpleRouter

from apps.catalog import views
from django.urls import path

router = SimpleRouter()
router.register("admin/products", views.AdminProductViewSet, basename="admin-product")

urlpatterns = [
    path("products/", views.ProductListView.as_view(), name="product-list"),
    path("products/<slug:slug>/", views.ProductDetailView.as_view(), name="product-detail"),
    path("categories/", views.CategoryListView.as_view(), name="category-list"),
    path("brands/", views.BrandListView.as_view(), name="brand-list"),
    *router.urls,
]
