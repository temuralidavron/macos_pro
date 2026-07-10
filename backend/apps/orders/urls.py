from django.urls import path
from rest_framework.routers import SimpleRouter

from apps.orders import views

router = SimpleRouter()
router.register("admin/orders", views.AdminOrderViewSet, basename="admin-order")

urlpatterns = [
    path("orders/", views.OrderCreateView.as_view(), name="order-create"),
    path("orders/<str:number>/pay/", views.OrderPayView.as_view(), name="order-pay"),
    path("orders/<str:number>/", views.OrderDetailView.as_view(), name="order-detail"),
    *router.urls,
]
