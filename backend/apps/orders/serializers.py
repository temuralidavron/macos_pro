from rest_framework import serializers

from apps.catalog.models import Product, ProductVariant
from apps.orders.models import Order, OrderItem


class OrderItemInputSerializer(serializers.Serializer):
    product = serializers.IntegerField()
    variant = serializers.IntegerField(required=False, allow_null=True)
    qty = serializers.IntegerField(min_value=1)


class OrderItemSerializer(serializers.ModelSerializer):
    subtotal = serializers.DecimalField(max_digits=14, decimal_places=2, read_only=True)

    class Meta:
        model = OrderItem
        fields = ["id", "product", "variant", "name", "price", "qty", "subtotal"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "number",
            "full_name",
            "phone",
            "address",
            "payment_method",
            "status",
            "status_display",
            "total",
            "created_at",
            "items",
        ]
        read_only_fields = ["number", "total", "created_at", "items"]


class OrderCreateSerializer(serializers.ModelSerializer):
    items = OrderItemInputSerializer(many=True, write_only=True)

    class Meta:
        model = Order
        fields = ["full_name", "phone", "address", "payment_method", "items"]

    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError("Savat bo'sh")
        return value

    def create(self, validated_data):
        items_data = validated_data.pop("items")
        request = self.context.get("request")
        user = request.user if request and request.user.is_authenticated else None

        order = Order.objects.create(user=user, **validated_data)

        total = 0
        for item in items_data:
            product = Product.objects.filter(id=item["product"], is_active=True).first()
            if not product:
                continue

            variant = None
            price = product.price
            name = product.name
            variant_id = item.get("variant")
            if variant_id:
                variant = ProductVariant.objects.filter(id=variant_id, product=product).first()
                if variant:
                    price = variant.price
                    name = f"{product.name} ({variant.label})"

            OrderItem.objects.create(
                order=order,
                product=product,
                variant=variant,
                name=name,
                price=price,
                qty=item["qty"],
            )
            total += price * item["qty"]

        order.total = total
        order.number = f"EL{100000 + order.id}"
        order.save(update_fields=["total", "number"])
        return order
