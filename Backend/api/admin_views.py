from django.contrib.auth import get_user_model
from django.db.models import Count, Prefetch
from django.db.models.functions import Lower
from rest_framework import status, viewsets
from rest_framework.authentication import SessionAuthentication, TokenAuthentication
from rest_framework.authtoken.models import Token
from rest_framework.decorators import (
    api_view, authentication_classes, permission_classes, throttle_classes,
)
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle

from .models import Program, Submission, University
from .serializers import ProgramSerializer, UniversitySerializer
from django.utils import timezone

from .models import Program, Recommendation, Submission, University
from django.shortcuts import get_object_or_404


def admin_api(methods):
    def wrap(fn):
        fn = permission_classes([IsAdminUser])(fn)
        fn = authentication_classes([TokenAuthentication])(fn)
        return api_view(methods)(fn)
    return wrap


class AdminModelViewSet(viewsets.ModelViewSet):
    authentication_classes = [TokenAuthentication, SessionAuthentication]
    permission_classes = [IsAdminUser]


class UniversityViewSet(AdminModelViewSet):
    queryset = University.objects.all().order_by(Lower("name"))
    serializer_class = UniversitySerializer


class ProgramViewSet(AdminModelViewSet):
    queryset = Program.objects.prefetch_related("universities__programs").order_by(Lower("name"))
    serializer_class = ProgramSerializer


class LoginThrottle(AnonRateThrottle):
    rate = "10/min"


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
@throttle_classes([LoginThrottle])
def admin_login(request):
    identifier = str(request.data.get("email", "")).strip()
    password = str(request.data.get("password", ""))
    fail = Response({"detail": "Invalid email or password."},
                    status=status.HTTP_401_UNAUTHORIZED)
    if not identifier or not password:
        return fail

    User = get_user_model()
    user = (
        User.objects.filter(email__iexact=identifier).first()
        or User.objects.filter(username__iexact=identifier).first()
    )
    if (user is None or not user.is_active or not user.is_staff
            or not user.check_password(password)):
        return fail

    token, _ = Token.objects.get_or_create(user=user)
    return Response({
        "token": token.key,
        "user": {"id": user.id, "username": user.username, "email": user.email},
    })


@admin_api(["POST"])
def admin_logout(request):
    Token.objects.filter(user=request.user).delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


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

def local_date(dt):
    """Date in the project's time zone, as YYYY-MM-DD."""
    if timezone.is_aware(dt):
        dt = timezone.localtime(dt)
    return dt.date().isoformat()


@admin_api(["GET"])
def submission_list(request):
    recs = Recommendation.objects.select_related("program").order_by("rank")
    submissions = (
        Submission.objects
        .select_related("strand")
        .prefetch_related(Prefetch("recommendations", queryset=recs))
        .order_by("-created_at")
    )
    data = []
    for s in submissions:
        first = next(iter(s.recommendations.all()), None)
        data.append({
            "result_id": s.result_id,
            "date_submitted": local_date(s.created_at),
            "strand": s.strand.name if s.strand else None,
            "top_recommendation": first.program.name if first else None,
        })
    return Response(data)

@admin_api(["GET"])
def submission_detail(request, result_id):
    submission = get_object_or_404(
        Submission.objects.select_related("strand"), result_id=result_id
    )
    return Response({
        "result_id": submission.result_id,
        "date_submitted": local_date(submission.created_at),
        "strand": submission.strand.name if submission.strand else None,
    })