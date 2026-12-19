import requests
from django.contrib.auth import get_user_model
from django.db.models import Count, Prefetch
from django.db.models.functions import Lower
from rest_framework import status, viewsets
from rest_framework.authentication import SessionAuthentication, TokenAuthentication
from rest_framework.authtoken.models import Token
from rest_framework.decorators import (
    api_view, authentication_classes, permission_classes, throttle_classes, action,
)
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.response import Response

from .models import AdminAccess, AuditLog, Program, Recommendation, Submission, University
from .serializers import ProgramSerializer, UniversitySerializer
from django.utils import timezone

from django.shortcuts import get_object_or_404
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.validators import validate_email
from rest_framework.throttling import AnonRateThrottle, UserRateThrottle
from django.conf import settings
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from django.core.paginator import EmptyPage, Paginator
from rest_framework.pagination import PageNumberPagination
import logging
import sys
from pathlib import Path
import pandas as pd
from rest_framework.decorators import parser_classes
from rest_framework.parsers import MultiPartParser, FormParser

from .recommend import reload_ml_model

logger = logging.getLogger(__name__)
MAX_CSV_BYTES = 10 * 1024 * 1024  # 10 MB


def _load_trainer():
    candidates = [
        Path(__file__).resolve().parent.parent / "ML",
        Path(__file__).resolve().parent.parent.parent / "ML",
        Path(__file__).resolve().parent.parent,
    ]
    for path in candidates:
        if path.exists() and str(path) not in sys.path:
            sys.path.insert(0, str(path))
    from run_mixed_smotenc import train_from_dataframe
    return train_from_dataframe


def admin_api(methods):
    def wrap(fn):
        fn = permission_classes([IsAdminUser])(fn)
        fn = authentication_classes([TokenAuthentication])(fn)
        return api_view(methods)(fn)
    return wrap

def record_audit_log(user, action, target, details=""):
    actor = user if getattr(user, "is_authenticated", False) else None
    AuditLog.objects.create(
        actor=actor,
        action=str(action).upper().strip(),
        target=str(target).strip(),
        details=str(details or "").strip(),
    )


def _actor_label(user):
    if not user:
        return "System"
    full_name = f"{user.first_name} {user.last_name}".strip()
    return full_name or user.email or user.username

class AdminModelViewSet(viewsets.ModelViewSet):
    authentication_classes = [TokenAuthentication, SessionAuthentication]
    permission_classes = [IsAdminUser]

    def initial(self, request, *args, **kwargs):
        super().initial(request, *args, **kwargs)
        if request.method not in ("GET", "HEAD", "OPTIONS"):
            perms = get_user_permissions(request.user)
            if not perms["can_edit_tables"]:
                self.permission_denied(
                    request,
                    message="You do not have permission to modify table records.",
                )

    def perform_create(self, serializer):
        obj = serializer.save()
        record_audit_log(
            self.request.user,
            "CREATE",
            f"{obj.__class__.__name__}: {obj}",
            f"ID {obj.pk}",
        )

    def perform_update(self, serializer):
        obj = serializer.save()
        record_audit_log(
            self.request.user,
            "UPDATE",
            f"{obj.__class__.__name__}: {obj}",
            f"ID {obj.pk}",
        )

    def perform_destroy(self, instance):
        label = f"{instance.__class__.__name__}: {instance}"
        pk = instance.pk
        instance.delete()
        record_audit_log(
            self.request.user,
            "DELETE",
            label,
            f"ID {pk}",
        )

class AdminTablePagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = "page_size"
    max_page_size = 100

    def get_paginated_response(self, data):
        return Response({
            "count": self.page.paginator.count,
            "page": self.page.number,
            "page_size": self.get_page_size(self.request),
            "total_pages": self.page.paginator.num_pages,
            "results": data,
        })

class UniversityViewSet(AdminModelViewSet):
    serializer_class = UniversitySerializer
    pagination_class = AdminTablePagination

    def get_queryset(self):
        active_programs_qs = Program.objects.filter(is_active=True).order_by("name")
        qs = (
            University.objects.filter(programs__is_active=True)
            .distinct()
            .prefetch_related(
                Prefetch("programs", queryset=active_programs_qs)
            )
            .order_by(Lower("name"))
        )

        if self.action == "list":
            archived = self.request.query_params.get("archived", "").lower()
            if archived in ("true", "1"):
                qs = qs.filter(is_archived=True)
            else:
                qs = qs.filter(is_archived=False)

            search = str(self.request.query_params.get("search", "")).strip()
            if search:
                qs = qs.filter(name__icontains=search)

            city_param = str(self.request.query_params.get("city", "")).strip()
            if city_param:
                cities = [c.strip() for c in city_param.split(",") if c.strip()]
                if cities:
                    qs = qs.filter(city__in=cities)

            type_param = str(self.request.query_params.get("type", "")).strip()
            if type_param:
                types = [t.strip() for t in type_param.split(",") if t.strip()]
                if types:
                    qs = qs.filter(type__in=types)

        return qs

    @action(detail=True, methods=["post"])
    def archive(self, request, pk=None):
        university = self.get_object()
        university.is_archived = True
        if hasattr(university, "archived_at"):
            university.archived_at = timezone.now()
            university.save(update_fields=["is_archived", "archived_at"])
        else:
            university.save(update_fields=["is_archived"])
        record_audit_log(
            request.user,
            "ARCHIVE",
            f"University: {university}",
            f"ID {university.pk}",
        )
        return Response(self.get_serializer(university).data)

    @action(detail=True, methods=["post"])
    def restore(self, request, pk=None):
        university = self.get_object()
        university.is_archived = False
        if hasattr(university, "archived_at"):
            university.archived_at = None
            university.save(update_fields=["is_archived", "archived_at"])
        else:
            university.save(update_fields=["is_archived"])
        record_audit_log(
            request.user,
            "RESTORE",
            f"University: {university}",
            f"ID {university.pk}",
        )
        return Response(self.get_serializer(university).data)
class ProgramViewSet(AdminModelViewSet):
    serializer_class = ProgramSerializer

    def get_queryset(self):
        active_programs_qs = Program.objects.filter(is_active=True)
        active_universities_qs = (
            University.objects.filter(is_archived=False, programs__is_active=True)
            .distinct()
            .prefetch_related(Prefetch("programs", queryset=active_programs_qs))
            .order_by(Lower("name"))
        )
        return (
            Program.objects.filter(is_active=True)
            .prefetch_related(
                Prefetch(
                    "universities",
                    queryset=active_universities_qs,
                    to_attr="prefetched_active_universities",
                )
            )
            .order_by(Lower("name"))
        )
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
        "user": serialize_user_summary(user),
    })


@admin_api(["POST"])
def admin_logout(request):
    Token.objects.filter(user=request.user).delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@admin_api(["GET"])
def dashboard(request):
    active_programs = Program.objects.filter(is_active=True)
    programs = (
        active_programs
        .annotate(recommendation_count=Count("recommendation"))
        .order_by("-recommendation_count", Lower("name"))
    )
    return Response({
        "totals": {
            "results": Submission.objects.count(),
            "programs": active_programs.count(),
            "universities": University.objects.filter(programs__is_active=True).distinct().count(),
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

    search = str(request.query_params.get("search", "")).strip()
    if search:
        submissions = submissions.filter(result_id__icontains=search)

    start_date = str(request.query_params.get("start_date", "")).strip()
    end_date = str(request.query_params.get("end_date", "")).strip()
    if start_date:
        submissions = submissions.filter(created_at__date__gte=start_date)
    if end_date:
        submissions = submissions.filter(created_at__date__lte=end_date)

    try:
        page_size = int(request.query_params.get("page_size", 15))
    except (TypeError, ValueError):
        page_size = 15
    page_size = max(1, min(page_size, 100))

    try:
        page_number = int(request.query_params.get("page", 1))
    except (TypeError, ValueError):
        page_number = 1
    page_number = max(1, page_number)

    paginator = Paginator(submissions, page_size)
    try:
        page_obj = paginator.page(page_number)
    except EmptyPage:
        page_obj = paginator.page(paginator.num_pages or 1)

    results = []
    for s in page_obj.object_list:
        first = next(iter(s.recommendations.all()), None)
        results.append({
            "result_id": s.result_id,
            "date_submitted": local_date(s.created_at),
            "strand": s.strand.name if s.strand else None,
            "top_recommendation": first.program.name if first else None,
        })

    return Response({
        "count": paginator.count,
        "page": page_obj.number,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "results": results,
    })
@admin_api(["GET", "DELETE"])
def submission_detail(request, result_id):
    submission = get_object_or_404(
        Submission.objects.select_related("strand"), result_id=result_id
    )
    if request.method == "DELETE":
        submission.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    return Response({
        "result_id": submission.result_id,
        "date_submitted": local_date(submission.created_at),
        "strand": submission.strand.name if submission.strand else None,
    })


def profile_data(user):
    return serialize_user_summary(user)


@admin_api(["GET", "PATCH"])
def profile(request):
    user = request.user

    if request.method == "PATCH":
        username = str(request.data.get("username", user.username)).strip()
        first = str(request.data.get("first_name", user.first_name)).strip()
        last = str(request.data.get("last_name", user.last_name)).strip()
        email = str(request.data.get("email", user.email)).strip()

        errors = {}
        if not username:
            errors["username"] = "Username is required."
        elif len(username) > 150:
            errors["username"] = "Too long."
        else:
            taken_username = (
                get_user_model().objects.filter(username__iexact=username)
                .exclude(pk=user.pk).exists()
            )
            if taken_username:
                errors["username"] = "That username is already used by another account."
        if len(first) > 150:
            errors["first_name"] = "Too long."
        if len(last) > 150:
            errors["last_name"] = "Too long."
        if not email:
            errors["email"] = "Email is required."
        else:
            try:
                validate_email(email)
            except DjangoValidationError:
                errors["email"] = "Enter a valid email address."
            else:
                taken = (
                    get_user_model().objects.filter(email__iexact=email)
                    .exclude(pk=user.pk).exists()
                )
                if taken:
                    errors["email"] = "That email is already used by another account."
        if errors:
            return Response(errors, status=status.HTTP_400_BAD_REQUEST)

        user.username, user.first_name, user.last_name, user.email = (
            username,
            first,
            last,
            email,
        )
        user.save(update_fields=["username", "first_name", "last_name", "email"])

    return Response(profile_data(user))


class PasswordThrottle(UserRateThrottle):
    rate = "5/min"


@admin_api(["POST"])
@throttle_classes([PasswordThrottle])
def change_password(request):
    user = request.user
    current = str(request.data.get("current_password", ""))
    new = str(request.data.get("new_password", ""))

    if not user.check_password(current):
        return Response({"current_password": "Current password is incorrect."},
                        status=status.HTTP_400_BAD_REQUEST)
    if new == current:
        return Response({"new_password": ["New password must be different."]},
                        status=status.HTTP_400_BAD_REQUEST)
    try:
        validate_password(new, user=user)
    except DjangoValidationError as e:
        return Response({"new_password": list(e.messages)},
                        status=status.HTTP_400_BAD_REQUEST)

    user.set_password(new)
    user.save()
    Token.objects.filter(user=user).delete()
    token = Token.objects.create(user=user)
    return Response({"token": token.key})


class PasswordResetThrottle(AnonRateThrottle):
    rate = "5/min"


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
@throttle_classes([PasswordResetThrottle])
def forgot_password(request):
    email = str(request.data.get("email", "")).strip()
    generic_message = {
        "detail": (
            "If an account with that email exists, "
            "password reset instructions have been sent."
        )
    }

    if not email:
        return Response(generic_message, status=status.HTTP_200_OK)

    try:
        validate_email(email)
    except DjangoValidationError:
        return Response(generic_message, status=status.HTTP_200_OK)

    User = get_user_model()
    user = (
        User.objects.filter(email__iexact=email, is_active=True, is_staff=True)
        .order_by("id")
        .first()
    )

    if (
        user is not None
        and getattr(settings, "BREVO_API_KEY", None)
        and getattr(settings, "BREVO_SENDER_EMAIL", None)
    ):
        uid = urlsafe_base64_encode(force_bytes(user.pk))
        token = PasswordResetTokenGenerator().make_token(user)
        frontend_base = getattr(
            settings, "FRONTEND_URL", "http://localhost:5173"
        ).rstrip("/")
        reset_link = f"{frontend_base}/admin/reset-password/{uid}/{token}"

        payload = {
            "sender": {
                "name": "College Seek-App",
                "email": settings.BREVO_SENDER_EMAIL,
            },
            "to": [{"email": user.email}],
            "subject": "College Seek-App Admin Password Reset",
            "textContent": (
                "Hello,\n\n"
                "We received a request to reset your College Seek-App admin password.\n"
                "Use the link below to set a new password:\n"
                f"{reset_link}\n\n"
                "If you did not request this, you can safely ignore this email."
            ),
        }

        try:
            response = requests.post(
                "https://api.brevo.com/v3/smtp/email",
                json=payload,
                headers={
                    "api-key": settings.BREVO_API_KEY,
                    "accept": "application/json",
                    "content-type": "application/json",
                },
                timeout=30,
            )
            print("ADMIN RESET BREVO STATUS:", response.status_code, flush=True)
            response.raise_for_status()
        except Exception as exc:
            print("ADMIN RESET BREVO ERROR:", str(exc), flush=True)

    return Response(generic_message, status=status.HTTP_200_OK)


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
@throttle_classes([PasswordResetThrottle])
def reset_password(request):
    uid = str(request.data.get("uid", "")).strip()
    token = str(request.data.get("token", "")).strip()
    new_password = str(request.data.get("new_password", ""))

    if not uid or not token or not new_password:
        return Response(
            {"detail": "Invalid or incomplete reset request."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    User = get_user_model()
    try:
        user_id = force_str(urlsafe_base64_decode(uid))
        user = User.objects.get(pk=user_id, is_active=True, is_staff=True)
    except (TypeError, ValueError, OverflowError, User.DoesNotExist):
        return Response(
            {"detail": "Invalid or expired reset link."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not PasswordResetTokenGenerator().check_token(user, token):
        return Response(
            {"detail": "Invalid or expired reset link."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        validate_password(new_password, user=user)
    except DjangoValidationError as exc:
        return Response(
            {"new_password": list(exc.messages)},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user.set_password(new_password)
    user.save()
    Token.objects.filter(user=user).delete()
    return Response(
        {"detail": "Password has been reset successfully."},
        status=status.HTTP_200_OK,
    )

@admin_api(["POST"])
def submission_bulk_delete(request):
    raw_ids = request.data.get("result_ids", [])
    if not isinstance(raw_ids, list) or not raw_ids:
        return Response(
            {"detail": "Provide a non-empty list of result_ids."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    result_ids = [str(rid).strip() for rid in raw_ids if str(rid).strip()]
    if not result_ids:
        return Response(
            {"detail": "No valid result_ids provided."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    deleted_count, _ = Submission.objects.filter(
        result_id__in=result_ids
    ).delete()
    return Response(
        {"deleted": deleted_count},
        status=status.HTTP_200_OK,
    )


@admin_api(["POST"])
@parser_classes([MultiPartParser, FormParser])
def retrain_model(request):
    uploaded_file = request.FILES.get("file")
    if not get_user_permissions(request.user)["can_train_model"]:
        return Response(
            {"error": "You do not have permission to retrain the model."},
            status=status.HTTP_403_FORBIDDEN,
        )
    if not uploaded_file:
        return Response(
            {"error": "Please upload a CSV file."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not uploaded_file.name.lower().endswith(".csv"):
        return Response(
            {"error": "Only .csv files are supported."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if uploaded_file.size > MAX_CSV_BYTES:
        return Response(
            {"error": "CSV file exceeds the 10 MB size limit."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        train_from_dataframe = _load_trainer()
        df = pd.read_csv(uploaded_file)
        summary = train_from_dataframe(df)
        reload_ml_model()
    except ModuleNotFoundError:
        logger.exception("run_mixed_smotenc module not found in deployment")
        return Response(
            {"error": "Model training module is unavailable in this deployment."},
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )
    except ValueError as exc:
        return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
    except Exception:
        logger.exception("Model retraining failed")
        return Response(
            {"error": "Retraining failed due to a server error."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )
    record_audit_log(
        request.user,
        "RETRAIN_MODEL",
        "Recommendation Model",
        f"File: {uploaded_file.name}, Valid rows: {summary.get('valid_rows', '—')}",
    )

    return Response(
        {"message": "Model retrained and reloaded successfully.", **summary},
        status=status.HTTP_200_OK,
    )

@admin_api(["GET"])
def audit_logs(request):
    logs = AuditLog.objects.select_related("actor").order_by("-created_at")[:50]
    data = [
        {
            "id": log.id,
            "date": local_date(log.created_at),
            "actor": _actor_label(log.actor),
            "action": log.action,
            "target": log.target,
            "details": log.details,
        }
        for log in logs
    ]
    return Response(data)


def get_user_permissions(user):
    if not user or not user.is_authenticated:
        return {
            "can_edit_tables": False,
            "can_train_model": False,
            "can_manage_users": False,
        }
    if user.is_superuser:
        return {
            "can_edit_tables": True,
            "can_train_model": True,
            "can_manage_users": True,
        }
    access = getattr(user, "admin_access", None)
    return {
        "can_edit_tables": bool(getattr(access, "can_edit_tables", False)),
        "can_train_model": bool(getattr(access, "can_train_model", False)),
        "can_manage_users": bool(getattr(access, "can_manage_users", True)),
    }


def serialize_user_summary(user):
    perms = get_user_permissions(user)
    full_name = f"{user.first_name} {user.last_name}".strip()
    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "full_name": full_name or user.email or user.username,
        "is_active": user.is_active,
        "is_superuser": user.is_superuser,
        "role": "Superadmin" if user.is_superuser else "Staff",
        "date_joined": local_date(user.date_joined) if user.date_joined else None,
        **perms,
    }


@admin_api(["GET"])
def admin_users(request):
    perms = get_user_permissions(request.user)
    if not perms["can_manage_users"]:
        return Response(
            {"detail": "You do not have permission to manage users."},
            status=status.HTTP_403_FORBIDDEN,
        )

    User = get_user_model()
    users = User.objects.select_related("admin_access").order_by("id")
    return Response([serialize_user_summary(u) for u in users])

    email = str(request.data.get("email", "")).strip()
    password = str(request.data.get("password", ""))
    first_name = str(request.data.get("first_name", "")).strip()
    last_name = str(request.data.get("last_name", "")).strip()
    can_edit_tables = bool(request.data.get("can_edit_tables", False))
    can_train_model = bool(request.data.get("can_train_model", False))

    errors = {}
    if not email:
        errors["email"] = ["Email is required."]
    else:
        try:
            validate_email(email)
        except DjangoValidationError:
            errors["email"] = ["Enter a valid email address."]
        else:
            if User.objects.filter(email__iexact=email).exists():
                errors["email"] = ["That email is already used by another account."]

    if not password:
        errors["password"] = ["Password is required."]
    else:
        try:
            validate_password(password)
        except DjangoValidationError as exc:
            errors["password"] = list(exc.messages)

    if errors:
        return Response(errors, status=status.HTTP_400_BAD_REQUEST)

    base_username = email.split("@")[0][:25] or "admin"
    username = base_username
    suffix = 1
    while User.objects.filter(username__iexact=username).exists():
        username = f"{base_username[:20]}_{suffix}"
        suffix += 1

    new_user = User.objects.create_user(
        username=username,
        email=email,
        password=password,
        first_name=first_name,
        last_name=last_name,
        is_staff=True,
        is_superuser=False,
        is_active=True,
    )
    AdminAccess.objects.create(
        user=new_user,
        can_edit_tables=can_edit_tables,
        can_train_model=can_train_model,
        can_manage_users=True,
    )
    record_audit_log(
        request.user,
        "CREATE_USER",
        f"User: {new_user.email}",
        f"Edit Tables: {can_edit_tables}, Train Model: {can_train_model}",
    )

    return Response(serialize_user_summary(new_user), status=status.HTTP_201_CREATED)


@admin_api(["PATCH"])
def admin_user_detail(request, user_id):
    if not request.user.is_superuser:
        return Response(
            {"detail": "Only a Superadmin can modify or remove user access."},
            status=status.HTTP_403_FORBIDDEN,
        )

    User = get_user_model()
    target = get_object_or_404(User, pk=user_id)

    if target.pk == request.user.pk:
        return Response(
            {"detail": "You cannot modify or remove your own access."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if target.is_superuser:
        return Response(
            {"detail": "Superadmin accounts cannot be modified or removed here."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    remove_totally = bool(request.data.get("remove_access", False))

    if remove_totally:
        target.is_active = False
        target.is_staff = False
        target.save(update_fields=["is_active", "is_staff"])
        AdminAccess.objects.filter(user=target).update(
            can_edit_tables=False,
            can_train_model=False,
        )
        Token.objects.filter(user=target).delete()
        record_audit_log(
            request.user,
            "DEACTIVATE_USER",
            f"User: {target.email or target.username}",
            "Removed access completely (is_active=False, is_staff=False)",
        )
        return Response(serialize_user_summary(target), status=status.HTTP_200_OK)

    access_obj, _ = AdminAccess.objects.get_or_create(user=target)
    updated_fields = []

    if "can_edit_tables" in request.data:
        access_obj.can_edit_tables = bool(request.data.get("can_edit_tables"))
        updated_fields.append("can_edit_tables")

    if "can_train_model" in request.data:
        access_obj.can_train_model = bool(request.data.get("can_train_model"))
        updated_fields.append("can_train_model")

    if updated_fields:
        access_obj.save(update_fields=updated_fields)

    next_active = target.is_active
    if "is_active" in request.data:
        next_active = bool(request.data.get("is_active"))
        if next_active and not target.is_staff:
            target.is_staff = True
            target.save(update_fields=["is_active", "is_staff"])
        else:
            target.save(update_fields=["is_active"])
        if not next_active:
            Token.objects.filter(user=target).delete()

    if not updated_fields and "is_active" not in request.data:
        return Response(
            {
                "detail": "Provide can_edit_tables, can_train_model, is_active, or remove_access."
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    action = (
        "ACTIVATE_USER"
        if ("is_active" in request.data and next_active)
        else "DEACTIVATE_USER"
        if ("is_active" in request.data and not next_active)
        else "UPDATE"
    )
    record_audit_log(
        request.user,
        action,
        f"User: {target.email or target.username}",
        f"Edit Tables: {access_obj.can_edit_tables}, Train Model: {access_obj.can_train_model}, Active: {target.is_active}",
    )

    return Response(serialize_user_summary(target), status=status.HTTP_200_OK)

