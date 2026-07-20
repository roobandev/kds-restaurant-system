from rest_framework import viewsets, filters
from django_filters.rest_framework import DjangoFilterBackend

from apps.accounts.permissions import IsAdminOrReadOnly
from .models import Table, Category, MenuItem
from .serializers import TableSerializer, CategorySerializer, MenuItemSerializer


class TableViewSet(viewsets.ModelViewSet):
    """CRUD for restaurant tables. Read: any staff. Write: Admin only."""
    queryset = Table.objects.all()
    serializer_class = TableSerializer
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['is_active']
    search_fields = ['number']


class CategoryViewSet(viewsets.ModelViewSet):
    """CRUD for menu categories. Read: any staff. Write: Admin only."""
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['is_active']
    search_fields = ['name']


class MenuItemViewSet(viewsets.ModelViewSet):
    """CRUD for menu items. Read: any staff (used by waiter order screen). Write: Admin only."""
    queryset = MenuItem.objects.select_related('category').all()
    serializer_class = MenuItemSerializer
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['category', 'is_available', 'is_veg']
    search_fields = ['name', 'description']
