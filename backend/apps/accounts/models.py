from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """
    Custom user model that extends Django's AbstractUser with a `role` field.

    Roles:
        ADMIN   - Full access: manage tables, menu, captains, view analytics
        CAPTAIN - Waiter/Captain: creates orders from the floor
        KITCHEN - Kitchen staff: views the Kitchen Display Screen, marks
                  orders as Complete/Cancelled
    """

    class Role(models.TextChoices):
        ADMIN = 'ADMIN', 'Admin'
        CAPTAIN = 'CAPTAIN', 'Captain / Waiter'
        KITCHEN = 'KITCHEN', 'Kitchen Staff'

    role = models.CharField(
        max_length=10,
        choices=Role.choices,
        default=Role.CAPTAIN,
        help_text='Determines what parts of the system this user can access.'
    )
    phone_number = models.CharField(max_length=15, blank=True)
    is_active_staff = models.BooleanField(
        default=True,
        help_text='Inactive staff will not appear in captain/kitchen selection lists.'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['first_name', 'username']

    def __str__(self):
        full_name = self.get_full_name()
        return f"{full_name or self.username} ({self.get_role_display()})"

    @property
    def is_admin(self):
        return self.role == self.Role.ADMIN

    @property
    def is_captain(self):
        return self.role == self.Role.CAPTAIN

    @property
    def is_kitchen(self):
        return self.role == self.Role.KITCHEN
