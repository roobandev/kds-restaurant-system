from datetime import datetime

from django.db.models import Sum, Count, F, Avg, ExpressionWrapper, DurationField, Q
from django.utils import timezone
from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend

from apps.accounts.permissions import IsCaptainOrAdmin, IsKitchenOrAdmin
from .models import Order, OrderItem
from .serializers import OrderSerializer, OrderCreateSerializer
from .utils import broadcast_order_event


class OrderViewSet(viewsets.ModelViewSet):
    """
    Handles order creation (Waiter) and order lifecycle management (Kitchen).

    - list/retrieve : any authenticated staff member
    - create        : Captain or Admin
    - complete/cancel: Kitchen or Admin
    - history/analytics: any authenticated staff member (read-only reports)
    """
    queryset = Order.objects.select_related('table', 'captain').prefetch_related('items').all()
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['status', 'source', 'table']
    search_fields = ['captain_name']

    def get_permissions(self):
        if self.action == 'create':
            return [IsAuthenticated(), IsCaptainOrAdmin()]
        if self.action in ('complete', 'cancel'):
            return [IsAuthenticated(), IsKitchenOrAdmin()]
        return [IsAuthenticated()]

    def get_serializer_class(self):
        if self.action == 'create':
            return OrderCreateSerializer
        return OrderSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        status_param = self.request.query_params.get('status')
        if status_param:
            qs = qs.filter(status=status_param.upper())

        date_from = self.request.query_params.get('date_from')
        date_to = self.request.query_params.get('date_to')
        if date_from:
            qs = qs.filter(created_at__date__gte=date_from)
        if date_to:
            qs = qs.filter(created_at__date__lte=date_to)

        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(
                Q(captain_name__icontains=search) |
                Q(table__number__icontains=search) |
                Q(id__icontains=search.replace('ORD-', '').lstrip('0') or '0')
            )
        return qs

    def perform_create(self, serializer):
        order = serializer.save()
        broadcast_order_event('order_created', OrderSerializer(order).data)
        # Stash the instance so `create()` can return the right response.
        self._created_order = order

    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        """POST /api/orders/{id}/complete/ - marks an order as Completed."""
        order = self.get_object()
        if order.status != Order.Status.RUNNING:
            return Response(
                {'detail': 'Only running orders can be marked completed.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        order.mark_completed()
        data = OrderSerializer(order).data
        broadcast_order_event('order_updated', data)
        return Response(data)

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        """POST /api/orders/{id}/cancel/ - marks an order as Cancelled."""
        order = self.get_object()
        if order.status != Order.Status.RUNNING:
            return Response(
                {'detail': 'Only running orders can be cancelled.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        order.mark_cancelled()
        data = OrderSerializer(order).data
        broadcast_order_event('order_updated', data)
        return Response(data)

    @action(detail=False, methods=['get'])
    def analytics(self, request):
        """
        GET /api/orders/analytics/?date_from=&date_to=
        Returns aggregate stats for the Admin Dashboard.
        """
        qs = self.get_queryset()

        by_status = dict(qs.values_list('status').annotate(count=Count('id')).values_list('status', 'count'))
        by_source = dict(qs.values_list('source').annotate(count=Count('id')).values_list('source', 'count'))

        completed = qs.filter(status=Order.Status.COMPLETED, completed_at__isnull=False)
        avg_duration_seconds = None
        if completed.exists():
            duration_expr = ExpressionWrapper(
                F('completed_at') - F('created_at'), output_field=DurationField()
            )
            avg_duration = completed.annotate(duration=duration_expr).aggregate(avg=Avg('duration'))['avg']
            if avg_duration:
                avg_duration_seconds = avg_duration.total_seconds()

        top_items = (
            OrderItem.objects.filter(order__in=qs)
            .values('item_name')
            .annotate(total_qty=Sum('quantity'))
            .order_by('-total_qty')[:5]
        )

        total_orders = qs.count()
        total_revenue = sum(
            item.subtotal for item in OrderItem.objects.filter(
                order__in=qs.exclude(status=Order.Status.CANCELLED)
            )
        )

        return Response({
            'total_orders': total_orders,
            'running': by_status.get(Order.Status.RUNNING, 0),
            'completed': by_status.get(Order.Status.COMPLETED, 0),
            'cancelled': by_status.get(Order.Status.CANCELLED, 0),
            'by_source': by_source,
            'avg_completion_seconds': avg_duration_seconds,
            'total_revenue': total_revenue,
            'top_items': list(top_items),
        })

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)
