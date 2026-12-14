import time
import requests
from django.core.management.base import BaseCommand
from api.models import University


class Command(BaseCommand):
    help = "One-off: fill latitude/longitude using OpenStreetMap Nominatim"

    def handle(self, *args, **options):
        headers = {"User-Agent": "college-seek-app-capstone/1.0 (pupseekapp@gmail.com)"}

        for u in University.objects.filter(latitude__isnull=True):
            attempts = [
                ("exact", f"{u.name}, {u.city}, Laguna, Philippines"),
                ("approx (barangay)", f"{u.barangay}, {u.city}, Laguna, Philippines"),
            ]
            for label, query in attempts:
                response = requests.get(
                    "https://nominatim.openstreetmap.org/search",
                    params={"q": query, "format": "jsonv2", "limit": 1, "countrycodes": "ph"},
                    headers=headers,
                    timeout=15,
                )
                time.sleep(1.1)
                results = response.json() if response.ok else []
                if results:
                    u.latitude = float(results[0]["lat"])
                    u.longitude = float(results[0]["lon"])
                    u.save(update_fields=["latitude", "longitude"])
                    self.stdout.write(f"{label:18} {u.name} -> {u.latitude}, {u.longitude}")
                    break
            else:
                self.stdout.write(self.style.WARNING(f"NOT FOUND       {u.name}"))