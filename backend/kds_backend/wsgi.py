"""WSGI config for kds_backend project (used for plain HTTP-only deployment)."""
import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'kds_backend.settings')

application = get_wsgi_application()
