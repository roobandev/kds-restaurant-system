from rest_framework import serializers

from apps.restaurant.models import Table, MenuItem
from apps.restaurant.serializers import TableSerializer
from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    """Read-only representation of a line item, shown on order cards."""

    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'menu_item', 'item_name', 'price', 'quantity', 'notes', 'subtotal']
        read_only_fields = fields


class OrderItemInputSerializer(serializers.Serializer):
    """Used only when creating an order - a lightweight (menu_item, qty, notes) tuple."""

    menu_item = serializers.PrimaryKeyRelatedField(queryset=MenuItem.objects.all())
    quantity = serializers.IntegerField(min_value=1, default=1)
    notes = serializers.CharField(max_length=255, required=False, allow_blank=True, default='')


class OrderSerializer(serializers.ModelSerializer):
    """
    Full read serializer for an Order - used on the Kitchen Display, the
    order history table, and returned after create/update actions.
    """

    items = OrderItemSerializer(many=True, read_only=True)
    table = TableSerializer(read_only=True)
    order_number = serializers.CharField(read_only=True)
    total_items = serializers.IntegerField(read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    source_display = serializers.CharField(source='get_source_display', read_only=True)

    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'table', 'captain', 'captain_name',
            'source', 'source_display', 'status', 'status_display', 'notes',
            'items', 'total_items', 'created_at', 'completed_at', 'cancelled_at',
        ]
        read_only_fields = fields


class OrderCreateSerializer(serializers.ModelSerializer):
    """
    Write serializer used by the Waiter Order screen to submit a new order.
    Accepts a table, captain name/source/notes, and a list of menu items
    with quantities + per-item notes.
    """

    items = OrderItemInputSerializer(many=True)
    table = serializers.PrimaryKeyRelatedField(
        queryset=Table.objects.all(), required=False, allow_null=True
    )

    class Meta:
        model = Order
        fields = ['id', 'table', 'captain_name', 'source', 'notes', 'items']

    def validate_items(self, items):
        if not items:
            raise serializers.ValidationError('An order must contain at least one item.')
        return items

    def create(self, validated_data):
        items_data = validated_data.pop('items')
        request = self.context.get('request')

        order = Order.objects.create(
            captain=request.user if request and request.user.is_authenticated else None,
            **validated_data,
        )

        order_items = []
        for item_data in items_data:
            menu_item = item_data['menu_item']
            order_items.append(OrderItem(
                order=order,
                menu_item=menu_item,
                item_name=menu_item.name,
                price=menu_item.price,
                quantity=item_data['quantity'],
                notes=item_data.get('notes', ''),
            ))
        OrderItem.objects.bulk_create(order_items)
        return order

    def to_representation(self, instance):
        # After create, return the full nested representation instead of
        # the flat write shape, so the frontend/websocket clients get a
        # ready-to-render order card.
        return OrderSerializer(instance, context=self.context).data
