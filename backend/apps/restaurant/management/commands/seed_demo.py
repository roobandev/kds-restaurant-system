"""
Seeds the database with a demo admin, captain, kitchen user, tables,
categories and menu items so the app is immediately usable after setup.

Usage:
    python manage.py seed_demo
"""
from django.core.management.base import BaseCommand
from django.db import transaction

from apps.accounts.models import User
from apps.restaurant.models import Table, Category, MenuItem


class Command(BaseCommand):
    help = 'Seed the database with demo users, tables, categories and menu items.'

    @transaction.atomic
    def handle(self, *args, **options):
        self._seed_users()
        self._seed_tables()
        self._seed_menu()
        self.stdout.write(self.style.SUCCESS('Demo data seeded successfully.'))

    def _seed_users(self):
        if not User.objects.filter(username='admin').exists():
            User.objects.create_superuser(
                username='admin', password='admin123',
                first_name='Restaurant', last_name='Admin', role=User.Role.ADMIN,
            )
            self.stdout.write('Created admin / admin123')

        captains = [('captain1', 'Ravi', 'Kumar'), ('captain2', 'Priya', 'Sharma')]
        for username, first, last in captains:
            if not User.objects.filter(username=username).exists():
                User.objects.create_user(
                    username=username, password='captain123',
                    first_name=first, last_name=last, role=User.Role.CAPTAIN,
                )
                self.stdout.write(f'Created {username} / captain123')

        if not User.objects.filter(username='kitchen1').exists():
            User.objects.create_user(
                username='kitchen1', password='kitchen123',
                first_name='Kitchen', last_name='Staff', role=User.Role.KITCHEN,
            )
            self.stdout.write('Created kitchen1 / kitchen123')

    def _seed_tables(self):
        for i in range(1, 11):
            Table.objects.get_or_create(number=f'T{i}', defaults={'capacity': 4})
        self.stdout.write('Seeded 10 tables (T1-T10).')

    def _seed_menu(self):
        categories_data = {
            'Starters': [
                ('Paneer Tikka', 220, True),
                ('Chicken 65', 260, False),
                ('Veg Spring Rolls', 180, True),
                ('Chilli Garlic Prawns', 320, False),
            ],
            'Main Course': [
                ('Butter Chicken', 340, False),
                ('Dal Makhani', 220, True),
                ('Paneer Butter Masala', 260, True),
                ('Mutton Rogan Josh', 380, False),
                ('Veg Biryani', 240, True),
                ('Chicken Biryani', 300, False),
            ],
            'Breads': [
                ('Butter Naan', 60, True),
                ('Garlic Naan', 70, True),
                ('Tandoori Roti', 40, True),
            ],
            'Beverages': [
                ('Masala Chai', 40, True),
                ('Fresh Lime Soda', 80, True),
                ('Cold Coffee', 120, True),
                ('Mango Lassi', 100, True),
            ],
            'Desserts': [
                ('Gulab Jamun', 90, True),
                ('Chocolate Brownie', 150, True),
            ],
        }
        for order, (cat_name, items) in enumerate(categories_data.items()):
            category, _ = Category.objects.get_or_create(
                name=cat_name, defaults={'display_order': order}
            )
            for name, price, is_veg in items:
                MenuItem.objects.get_or_create(
                    name=name, category=category,
                    defaults={'price': price, 'is_veg': is_veg, 'is_available': True},
                )
        self.stdout.write('Seeded categories & menu items.')
