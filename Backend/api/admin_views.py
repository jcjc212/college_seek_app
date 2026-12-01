from django.db.models import Count
from django.db.models.functions import Lower
from rest_framework.authentication import TokenAuthentication
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response

from .models import Program, Submission, University


def admin_api(methods):
    """Token auth + staff only (same protection as your admin viewsets)."""
    def wrap(fn):
        fn = permission_classes([IsAdminUser])(fn)
        fn = authentication_classes([TokenAuthentication])(fn)
        return api_view(methods)(fn)
    return wrap


@admin_api(["GET"])
def dashboard(request):
    programs = (
        Program.objects
        .annotate(recommendation_count=Count("recommendation"))
        .order_by("-recommendation_count", Lower("name"))
    )
    return Response({
        "totals": {
            "results": Submission.objects.count(),
            "programs": Program.objects.count(),
            "universities": University.objects.count(),
        },
        "programs": [
            {"id": p.id, "name": p.name, "recommendationCount": p.recommendation_count}
            for p in programs
        ],
    })