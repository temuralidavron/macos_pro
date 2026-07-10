import os

from django.contrib.auth.models import User
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = "Create a default admin (staff) user for the custom admin panel"

    def handle(self, *args, **options):
        username = os.environ.get("ADMIN_USERNAME", "admin")
        email = os.environ.get("ADMIN_EMAIL", "admin@elektro.uz")
        password = os.environ.get("ADMIN_PASSWORD", "admin12345")

        if User.objects.filter(username=username).exists():
            self.stdout.write(f"Admin '{username}' already exists")
            return

        User.objects.create_superuser(username=username, email=email, password=password)
        self.stdout.write(self.style.SUCCESS(f"Created admin '{username}'"))
