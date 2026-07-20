"""
ASGI config for kds_backend project.

Routes plain HTTP requests to the standard Django app, and WebSocket
connections (ws://.../ws/kitchen/) to the Channels consumers defined in
apps.orders.routing.
"""
import os

from django.core.asgi import get_asgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'kds_backend.settings')

# django_asgi_app must be initialized before importing anything that touches
# models / apps registry (e.g. the routing module below).
django_asgi_app = get_asgi_application()

from channels.routing import ProtocolTypeRouter, URLRouter  # noqa: E402
from apps.orders import routing  # noqa: E402

application = ProtocolTypeRouter({
    'http': django_asgi_app,
    'websocket': URLRouter(routing.websocket_urlpatterns),
})
