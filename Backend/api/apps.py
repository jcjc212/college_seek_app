import os, sys, threading
from django.apps import AppConfig

class ApiConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "api"

    def ready(self):
        if "runserver" not in sys.argv or os.environ.get("RUN_MAIN") != "true":
            return 
        from .ocr_service import get_ocr_pipeline
        threading.Thread(target=get_ocr_pipeline, daemon=True).start()