from django.db import models


class Table(models.Model):
    """A physical dine-in table that orders can be placed against."""

    number = models.CharField(max_length=20, unique=True, help_text='e.g. T1, T2, Patio-3')
    capacity = models.PositiveSmallIntegerField(default=4)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['number']

    def __str__(self):
        return f"Table {self.number}"


class Category(models.Model):
    """A menu category, e.g. Starters, Main Course, Beverages, Desserts."""

    name = models.CharField(max_length=100, unique=True)
    description = models.CharField(max_length=255, blank=True)
    display_order = models.PositiveSmallIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['display_order', 'name']
        verbose_name_plural = 'Categories'

    def __str__(self):
        return self.name


class MenuItem(models.Model):
    """A sellable dish/drink belonging to a Category."""

    category = models.ForeignKey(
        Category, on_delete=models.PROTECT, related_name='menu_items'
    )
    name = models.CharField(max_length=150)
    description = models.CharField(max_length=500, blank=True)
    price = models.DecimalField(max_digits=8, decimal_places=2)
    image = models.ImageField(upload_to='menu_items/', blank=True, null=True)
    is_veg = models.BooleanField(default=True, help_text='True = Vegetarian, False = Non-Vegetarian')
    is_available = models.BooleanField(default=True, help_text='Toggle off to 86 an item without deleting it.')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['category__display_order', 'name']

    def __str__(self):
        return f"{self.name} (₹{self.price})"
