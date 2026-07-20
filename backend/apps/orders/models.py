from django.conf import settings
from django.db import models
from django.utils import timezone

from apps.restaurant.models import Table, MenuItem


class Order(models.Model):
    """
    A single kitchen order. Created by a Captain/Waiter, tracked live on the
    Kitchen Display, and resolved to COMPLETED or CANCELLED by Kitchen staff.
    """

    class Status(models.TextChoices):
        RUNNING = 'RUNNING', 'Running'
        COMPLETED = 'COMPLETED', 'Completed'
        CANCELLED = 'CANCELLED', 'Cancelled'

    class Source(models.TextChoices):
        DINE_IN = 'DINE_IN', 'Dine In'
        PARCEL = 'PARCEL', 'Parcel'
        SWIGGY = 'SWIGGY', 'Swiggy'
        ZOMATO = 'ZOMATO', 'Zomato'

    table = models.ForeignKey(
        Table, on_delete=models.PROTECT, related_name='orders',
        null=True, blank=True,
        help_text='Optional for parcel / delivery-aggregator orders.'
    )
    captain = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='orders', help_text='The logged-in captain who created this order.'
    )
    captain_name = models.CharField(
        max_length=100,
        help_text='Snapshot of the captain name at the time the order was placed.'
    )
    source = models.CharField(max_length=10, choices=Source.choices, default=Source.DINE_IN)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.RUNNING)
    notes = models.TextField(blank=True, help_text='Overall special instructions for the order.')

    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    cancelled_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.order_number} - {self.get_status_display()}"

    @property
    def order_number(self):
        """Human friendly order number derived from the primary key."""
        return f"ORD-{self.id:05d}"

    @property
    def total_items(self):
        return sum(item.quantity for item in self.items.all())

    def mark_completed(self):
        self.status = self.Status.COMPLETED
        self.completed_at = timezone.now()
        self.save(update_fields=['status', 'completed_at'])

    def mark_cancelled(self):
        self.status = self.Status.CANCELLED
        self.cancelled_at = timezone.now()
        self.save(update_fields=['status', 'cancelled_at'])


class OrderItem(models.Model):
    """
    A single line item within an Order. Snapshots the menu item's name and
    price at order time, so historical orders remain accurate even if the
    menu changes later.
    """

    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    menu_item = models.ForeignKey(
        MenuItem, on_delete=models.PROTECT, related_name='order_items',
        null=True, blank=True,
    )
    item_name = models.CharField(max_length=150)
    price = models.DecimalField(max_digits=8, decimal_places=2)
    quantity = models.PositiveIntegerField(default=1)
    notes = models.CharField(max_length=255, blank=True)

    class Meta:
        ordering = ['id']

    def __str__(self):
        return f"{self.quantity} x {self.item_name}"

    @property
    def subtotal(self):
        return self.price * self.quantity
