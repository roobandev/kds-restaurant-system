"""
Utility for broadcasting order events to any connected Kitchen Display
Screens in real time, over the Django Channels channel layer (Redis).
"""
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from django.conf import settings


def broadcast_order_event(event_type: str, order_data: dict):
    """
    Sends an order event to the 'kitchen_updates' group.

    event_type: one of 'order_created', 'order_updated'
    order_data: the serialized Order (OrderSerializer(order).data)
    """
    channel_layer = get_channel_layer()
    if channel_layer is None:
        # Channel layer not configured (e.g. Redis unavailable) - fail
        # silently so the HTTP request/response cycle is never blocked.
        return

    async_to_sync(channel_layer.group_send)(
        settings.KITCHEN_UPDATES_GROUP,
        {
            'type': 'order.event',
            'data': {
                'event': event_type,
                'order': order_data,
            },
        },
    )
