from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ['username', 'first_name', 'last_name', 'role', 'is_active', 'is_active_staff']
    list_filter = ['role', 'is_active', 'is_active_staff']
    fieldsets = UserAdmin.fieldsets + (
        ('KDS Role', {'fields': ('role', 'phone_number', 'is_active_staff')}),
    )
