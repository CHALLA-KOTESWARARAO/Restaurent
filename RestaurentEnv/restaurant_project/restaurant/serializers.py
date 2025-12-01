from rest_framework import serializers
from .models import Dish, Order, OrderItem


# ==================== DISH ====================
class DishSerializer(serializers.ModelSerializer):
    class Meta:
        model = Dish
        fields = "__all__"


# ========== USED FOR INPUT FROM REACT ==========
class OrderItemInputSerializer(serializers.Serializer):
    dish = serializers.IntegerField()
    quantity = serializers.IntegerField()
    price = serializers.DecimalField(max_digits=8, decimal_places=2)


# ========== USED FOR OUTPUT ==========
class OrderItemSerializer(serializers.ModelSerializer):
    dish_name = serializers.ReadOnlyField(source="dish.name")
    subtotal = serializers.ReadOnlyField()

    class Meta:
        model = OrderItem
        fields = ["id", "dish", "dish_name", "quantity", "price", "subtotal"]


# ========== MAIN ORDER SERIALIZER ==========
class OrderSerializer(serializers.ModelSerializer):
    # input from React
    items = OrderItemInputSerializer(many=True, write_only=True)

    # output response
    order_items = OrderItemSerializer(many=True, read_only=True, source="items")
    total_amount = serializers.ReadOnlyField()

    class Meta:
        model = Order
        fields = [
            "id",
            "customer_name",
            "table_number",
            "status",
            "created_at",
            "updated_at",
            "items",         # POST
            "order_items",   # GET response
            "total_amount",
        ]
        read_only_fields = ["created_at", "updated_at"]

    def create(self, validated_data):
        items_data = validated_data.pop("items", [])
        order = Order.objects.create(**validated_data)

        for item in items_data:
            OrderItem.objects.create(
                order=order,
                dish_id=item["dish"],        # 🔥 important
                quantity=item["quantity"],
                price=item["price"]
            )
        return order

    def update(self, instance, validated_data):
        items_data = validated_data.pop("items", [])
        for k, v in validated_data.items():
            setattr(instance, k, v)
        instance.save()

        instance.items.all().delete()

        for item in items_data:
            OrderItem.objects.create(
                order=instance,
                dish_id=item["dish"],
                quantity=item["quantity"],
                price=item["price"]
            )
        return instance
