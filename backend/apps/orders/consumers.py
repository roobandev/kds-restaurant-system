import json

from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncWebsocketConsumer
from django.conf import settings
from rest_framework.authtoken.models import Token


class KitchenConsumer(AsyncWebsocketConsumer):
    """
    WebSocket endpoint: ws://<host>/ws/kitchen/?token=<auth_token>

    Any authenticated staff member (Kitchen, Admin, or Captain) can connect
    to receive live 'order_created' / 'order_updated' events without
    refreshing the page. Authentication is performed via a DRF auth token
    passed as a query parameter, since browsers cannot set custom headers
    on WebSocket handshakes.
    """

    group_name = None

    async def connect(self):
        user = await self._authenticate()
        if user is None:
            await self.close(code=4001)  # Unauthorized
            return

        self.group_name = settings.KITCHEN_UPDATES_GROUP
        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()
        await self.send(text_data=json.dumps({
            'event': 'connection_established',
            'message': 'Connected to live kitchen order feed.',
        }))

    async def disconnect(self, close_code):
        if self.group_name:
            await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def receive(self, text_data=None, bytes_data=None):
        # This consumer is broadcast-only from the server's perspective, but
        # we support a simple ping/pong for client-side connection health
        # checks.
        if text_data:
            try:
                payload = json.loads(text_data)
            except json.JSONDecodeError:
                return
            if payload.get('action') == 'ping':
                await self.send(text_data=json.dumps({'event': 'pong'}))

    async def order_event(self, event):
        """Handler for messages of type 'order.event' sent via group_send."""
        await self.send(text_data=json.dumps(event['data']))

    @database_sync_to_async
    def _authenticate(self):
        query_string = self.scope.get('query_string', b'').decode()
        params = dict(pair.split('=', 1) for pair in query_string.split('&') if '=' in pair)
        token_key = params.get('token')
        if not token_key:
            return None
        try:
            token = Token.objects.select_related('user').get(key=token_key)
        except Token.DoesNotExist:
            return None
        if not token.user.is_active:
            return None
        return token.user
