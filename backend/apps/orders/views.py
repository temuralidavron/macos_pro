from rest_framework import status
from rest_framework.generics import CreateAPIView, RetrieveAPIView
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.viewsets import ModelViewSet

from apps.orders.models import Order
from apps.orders.serializers import OrderCreateSerializer, OrderSerializer


class OrderCreateView(CreateAPIView):
    permission_classes = [AllowAny]
    serializer_class = OrderCreateSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = serializer.save()
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


class OrderDetailView(RetrieveAPIView):
    permission_classes = [AllowAny]
    serializer_class = OrderSerializer
    lookup_field = "number"
    queryset = Order.objects.prefetch_related("items")


class OrderPayView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, number):
        order = Order.objects.filter(number=number).first()
        if not order:
            return Response({"detail": "Buyurtma topilmadi"}, status=status.HTTP_404_NOT_FOUND)
        order.status = Order.Status.PAID
        order.save(update_fields=["status"])
        return Response(OrderSerializer(order).data)


class AdminOrderViewSet(ModelViewSet):
    permission_classes = [IsAdminUser]
    serializer_class = OrderSerializer
    queryset = Order.objects.prefetch_related("items").all()
    http_method_names = ["get", "patch", "head", "options"]
