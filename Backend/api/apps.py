import os
import sys
import threading
from django.apps import AppConfig


class ApiConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "api"

    def ready(self):
        if "runserver" not in sys.argv or os.environ.get("RUN_MAIN") != "true":
            return
        try:
            from .ocr_service import get_ocr_pipeline
        except ImportError:
            return
        threading.Thread(target=get_ocr_pipeline, daemon=True).start()