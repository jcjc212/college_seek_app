import requests
from django.contrib.auth import get_user_model
from django.db.models import Count, Prefetch, Q
from django.db.models.functions import Lower
from rest_framework import status, viewsets
from rest_framework.authentication import SessionAuthentication, TokenAuthentication
from rest_framework.authtoken.models import Token
from rest_framework.decorators import (
    api_view, authentication_classes, permission_classes, throttle_classes, action,
)
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.response import Response

from .models import (
    AdminAccess,
    AuditLog,
    Program,
    Recommendation,
    StudentProfile,
    Submission,
    University,
)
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
from django.db import transaction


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


@admin_api(["GET", "POST"])
def admin_users(request):
    perms = get_user_permissions(request.user)
    if not perms["can_manage_users"]:
        return Response(
            {"detail": "You do not have permission to manage users."},
            status=status.HTTP_403_FORBIDDEN,
        )

    User = get_user_model()
    if request.method == "GET":
        users = (
            User.objects.filter(Q(is_staff=True) | Q(is_superuser=True))
            .select_related("admin_access")
            .order_by("id")
        )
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


RIASEC_COLS = ["R", "I", "A", "S", "E", "C"]
TRAIT_LABELS = {
    "R": "Realistic (R)",
    "I": "Investigative (I)",
    "A": "Artistic (A)",
    "S": "Social (S)",
    "E": "Enterprising (E)",
    "C": "Conventional (C)",
}


def _find_baseline_csv():
    repo_root = Path(__file__).resolve().parents[2]
    candidates = [
        Path(__file__).resolve().parent.parent / "ML" / "data" / "clean_data.csv",
        Path(__file__).resolve().parent.parent.parent / "ML" / "data" / "clean_data.csv",
        repo_root / "Backend" / "ML" / "data" / "clean_data.csv",
        Path(settings.BASE_DIR) / "ML" / "data" / "clean_data.csv",
        Path(settings.BASE_DIR) / "Backend" / "ML" / "data" / "clean_data.csv",
    ]
    for candidate in candidates:
        if candidate.exists():
            return candidate
    return candidates[0]


def _load_baseline_df():
    csv_path = _find_baseline_csv()
    if not csv_path.exists():
        return pd.DataFrame(columns=[*RIASEC_COLS, "strand", "program", "dominant_trait", "source"])

    df = pd.read_csv(csv_path)

    rename_map = {
        "R_score": "R",
        "I_score": "I",
        "A_score": "A",
        "S_score": "S",
        "E_score": "E",
        "C_score": "C",
    }
    for col in df.columns:
        low = col.strip().lower()
        if low in ("r", "i", "a", "s", "e", "c"):
            rename_map[col] = low.upper()
        elif low in ("r_score", "i_score", "a_score", "s_score", "e_score", "c_score"):
            rename_map[col] = low[0].upper()
        elif low in ("shs_strand", "strand_name"):
            rename_map[col] = "strand"
        elif low in ("target_program", "accepted_program", "course", "program_name"):
            rename_map[col] = "program"
    if rename_map:
        df = df.rename(columns=rename_map)

    if not all(c in df.columns for c in RIASEC_COLS) or "program" not in df.columns:
        return pd.DataFrame(columns=[*RIASEC_COLS, "strand", "program", "dominant_trait", "source"])

    if "strand" not in df.columns:
        df["strand"] = "Unspecified"

    df = df.dropna(subset=["program"]).copy()
    for col in RIASEC_COLS:
        df[col] = pd.to_numeric(df[col], errors="coerce")
    df = df.dropna(subset=RIASEC_COLS).copy()

    if df.empty:
        df["dominant_trait"] = []
        df["source"] = []
        return df

    df["program"] = df["program"].astype(str).str.strip()
    df["strand"] = df["strand"].fillna("Unspecified").astype(str).str.strip()
    df["dominant_trait"] = df[RIASEC_COLS].idxmax(axis=1)
    df["source"] = "historical_baseline"
    return df


@admin_api(["GET"])
def admin_analytics(request):
    """
    GET /api/admin/analytics/
    Query params:
- source:      'historical_baseline' | 'school_year' | 'email_followup' | 'all'
- school_year: e.g. '2026-2027' (used when source='school_year')
- strand:      'all' | <strand name>
- trait:       'R' | 'I' | 'A' | 'S' | 'E' | 'C'
- program:     <program name>
    """
    source_filter = str(request.query_params.get("source", "historical_baseline")).strip()
    school_year_filter = str(request.query_params.get("school_year", "")).strip()
    strand_filter = str(request.query_params.get("strand", "all")).strip()
    selected_trait = str(request.query_params.get("trait", "I")).strip().upper()
    if selected_trait not in RIASEC_COLS:
        selected_trait = "I"
    selected_program = str(request.query_params.get("program", "")).strip()

    available_school_years = list(
        StudentProfile.objects.filter(status=StudentProfile.Status.ALUMNI)
        .exclude(lifecycle_school_year="")
        .values_list("lifecycle_school_year", flat=True)
        .distinct()
        .order_by("-lifecycle_school_year")
    )

    try:
        baseline_df = _load_baseline_df()
    except Exception:
        logger.exception("Failed to load baseline CSV for analytics")
        baseline_df = pd.DataFrame(
            columns=[*RIASEC_COLS, "strand", "program", "dominant_trait", "source"]
        )

    def _load_alumni_sy_df(sy=""):
        qs = StudentProfile.objects.select_related(
            "user", "enrolled_program"
        ).filter(
            status=StudentProfile.Status.ALUMNI,
            enrolled_program__isnull=False,
        )
        if sy:
            qs = qs.filter(lifecycle_school_year=sy)

        rows = []
        for prof in qs:
            latest_sub = (
                Submission.objects.filter(user=prof.user)
                .prefetch_related("riasec_scores", "grades__subject")
                .select_related("strand")
                .order_by("-created_at")
                .first()
            )
            scores = {col: 0.0 for col in RIASEC_COLS}
            if latest_sub:
                for sc in latest_sub.riasec_scores.all():
                    cat = str(sc.category or "").strip().upper()
                    if cat in scores:
                        scores[cat] = float(sc.percentage or 0)

            strand_name = (
                latest_sub.strand.name
                if latest_sub and latest_sub.strand
                else "Unspecified"
            )
            dominant = max(RIASEC_COLS, key=lambda c: scores[c])
            rows.append({
                **scores,
                "strand": strand_name,
                "program": prof.enrolled_program.name,
                "dominant_trait": dominant,
                "source": "school_year",
                "school_year": prof.lifecycle_school_year or "",
            })

        cols = [*RIASEC_COLS, "strand", "program", "dominant_trait", "source", "school_year"]
        return pd.DataFrame(rows, columns=cols) if rows else pd.DataFrame(columns=cols)

    if source_filter == "school_year":
        df = _load_alumni_sy_df(school_year_filter)
    elif source_filter == "email_followup":
        df = baseline_df.iloc[0:0].copy()
    elif source_filter == "all":
        alumni_df = _load_alumni_sy_df("")
        df = pd.concat([baseline_df, alumni_df], ignore_index=True)
    else:
        df = baseline_df

    available_strands = (
        sorted(s for s in df["strand"].unique() if s and s != "Unspecified")
        if not df.empty
        else []
    )

    if strand_filter and strand_filter.lower() != "all" and not df.empty:
        df = df[df["strand"].str.lower() == strand_filter.lower()].copy()

    total_records = int(len(df))
    programs = sorted(df["program"].unique().tolist()) if not df.empty else []

    if not selected_program and programs:
        selected_program = programs[0]

    # 1. KPI Summary
    top_trait = None
    top_trait_pct = 0.0
    top_strand = None
    top_strand_pct = 0.0

    if total_records > 0:
        trait_counts = df["dominant_trait"].value_counts()
        top_trait_code = trait_counts.index[0]
        top_trait = TRAIT_LABELS.get(top_trait_code, top_trait_code)
        top_trait_pct = round((trait_counts.iloc[0] / total_records) * 100, 1)

        strand_counts = df["strand"].value_counts()
        top_strand = strand_counts.index[0]
        top_strand_pct = round((strand_counts.iloc[0] / total_records) * 100, 1)

    # 2. Dominant RIASEC Trait -> Accepted Programs
    trait_df = df[df["dominant_trait"] == selected_trait] if total_records > 0 else df.iloc[0:0]
    trait_n = int(len(trait_df))
    trait_to_programs = []
    if trait_n > 0:
        for prog_name, count in trait_df["program"].value_counts().items():
            trait_to_programs.append({
                "program": prog_name,
                "count": int(count),
                "percentage": round((count / trait_n) * 100, 1),
            })

    # 3. Program -> Average RIASEC Profile
    prog_df = (
        df[df["program"] == selected_program]
        if (total_records > 0 and selected_program)
        else df.iloc[0:0]
    )
    prog_n = int(len(prog_df))
    averages = (
        {col: round(float(prog_df[col].mean()), 2) for col in RIASEC_COLS}
        if prog_n > 0
        else {col: 0.0 for col in RIASEC_COLS}
    )

    score_max = float(max(20.0, df[RIASEC_COLS].max().max())) if total_records > 0 else 20.0

    p_top_strand = None
    p_top_strand_pct = 0.0
    if prog_n > 0:
        sc = prog_df["strand"].value_counts()
        p_top_strand = sc.index[0]
        p_top_strand_pct = round((sc.iloc[0] / prog_n) * 100, 1)

    avg_grade = None
    if prog_n > 0:
        if "grade_midpoint" in prog_df.columns:
            vals = pd.to_numeric(prog_df["grade_midpoint"], errors="coerce").dropna()
            if not vals.empty:
                avg_grade = round(float(vals.mean()), 1)
        elif all(c in prog_df.columns for c in ("core_avg", "applied_avg", "specialized_avg")):
            subj_means = prog_df[["core_avg", "applied_avg", "specialized_avg"]].apply(
                pd.to_numeric, errors="coerce"
            ).mean(axis=1).dropna()
            if not subj_means.empty:
                avg_grade = round(float(subj_means.mean()), 1)

    # 4. Cross-Summary Table
    summary_table = []
    for prog_name in programs:
        sub = df[df["program"] == prog_name]
        n = int(len(sub))
        if n == 0:
            continue
        trait_vc = sub["dominant_trait"].value_counts()
        dom_code = trait_vc.index[0] if not trait_vc.empty else "I"
        sc = sub["strand"].value_counts()
        top_strand_label = (
            f"{sc.index[0]} ({round((sc.iloc[0] / n) * 100)}%)"
            if not sc.empty
            else "—"
        )
        summary_table.append({
            "program": prog_name,
            "tracked_n": n,
            "dominant_trait": TRAIT_LABELS.get(dom_code, dom_code),
            "top_strand": top_strand_label,
        })

    return Response({
        "kpis": {
            "total_records": total_records,
            "program_count": len(programs),
            "top_trait": top_trait,
            "top_trait_pct": top_trait_pct,
            "top_strand": top_strand,
            "top_strand_pct": top_strand_pct,
        },
        "filters": {
            "source": source_filter,
            "school_year": school_year_filter,
            "school_years": available_school_years,
            "strand": strand_filter,
            "strands": available_strands,
            "programs": programs,
            "selected_trait": selected_trait,
            "selected_program": selected_program,
        },
        "trait_to_programs": {
            "trait": selected_trait,
            "trait_label": TRAIT_LABELS[selected_trait],
            "sample_size": trait_n,
            "items": trait_to_programs,
        },
        "program_profile": {
            "program": selected_program,
            "sample_size": prog_n,
            "averages": averages,
            "score_max": score_max,
            "top_strand": p_top_strand,
            "top_strand_pct": p_top_strand_pct,
            "avg_grade": avg_grade,
        },
        "summary_table": summary_table,
    })


def get_school_year(dt=None):
    dt = dt or timezone.now()
    if timezone.is_aware(dt):
        dt = timezone.localtime(dt)
    if dt.month >= 6:
        return f"{dt.year}-{dt.year + 1}"
    return f"{dt.year - 1}-{dt.year}"


def _send_graduation_followup_email(user, school_year):
    if not user.email:
        return False, "Student has no email address."
    api_key = getattr(settings, "BREVO_API_KEY", None)
    sender_email = getattr(settings, "BREVO_SENDER_EMAIL", None)
    if not api_key or not sender_email:
        return False, "Brevo email settings are not configured."

    frontend_base = getattr(settings, "FRONTEND_URL", "http://localhost:5173").rstrip("/")
    profile_url = f"{frontend_base}/profile"
    name = user.first_name or user.email

    payload = {
        "sender": {"name": "College Seek-App", "email": sender_email},
        "to": [{
            "email": user.email,
            "name": f"{user.first_name} {user.last_name}".strip() or name,
        }],
        "subject": "Congratulations, Graduate! Please update your SEEK-APP profile",
        "textContent": (
            f"Hi {name},\n\n"
            f"Congratulations on your graduation! Your College Seek-App account "
            f"has been marked as Graduated (Alumni) for S.Y. {school_year}.\n\n"
            "Please take a minute to log in and:\n"
            "  1. Check that your profile details and status are correct\n"
            "  2. Record the college program you are enrolled in\n\n"
            "Your answers help us improve program recommendations for "
            "future students.\n\n"
            f"Update your profile here:\n{profile_url}\n\n"
            "Thank you,\n"
            "College Seek-App Team"
        ),
    }

    try:
        resp = requests.post(
            "https://api.brevo.com/v3/smtp/email",
            json=payload,
            headers={
                "api-key": api_key,
                "accept": "application/json",
                "content-type": "application/json",
            },
            timeout=30,
        )
        if not resp.ok:
            logger.error(
                "Brevo graduation email rejected (%s): %s",
                resp.status_code,
                resp.text,
            )
        resp.raise_for_status()
        return True, None
    except Exception as exc:
        logger.exception("Graduation follow-up email failed for user %s", user.pk)
        return False, str(exc)

@admin_api(["POST"])
def admin_student_graduate(request, user_id):
    User = get_user_model()
    student_user = get_object_or_404(
        User, pk=user_id, is_staff=False, is_superuser=False
    )
    profile, _ = StudentProfile.objects.get_or_create(user=student_user)

    now = timezone.now()
    requested_sy = str(request.data.get("school_year", "")).strip()
    school_year = requested_sy or get_school_year(now)

    was_already_alumni = profile.status == StudentProfile.Status.ALUMNI
    profile.status = StudentProfile.Status.ALUMNI
    profile.lifecycle_school_year = school_year
    if not profile.graduated_at:
        profile.graduated_at = now
    profile.save(update_fields=["status", "lifecycle_school_year", "graduated_at"])

    email_queued = False
    if not was_already_alumni and profile.followup_email_sent_at is None:
        def _send_after_commit():
            ok, err = _send_graduation_followup_email(student_user, school_year)
            if ok:
                StudentProfile.objects.filter(pk=profile.pk).update(
                    followup_email_sent_at=timezone.now()
                )
            else:
                logger.warning(
                    "Graduation email not sent for user %s: %s",
                    student_user.pk,
                    err,
                )

        transaction.on_commit(_send_after_commit)
        email_queued = True

    record_audit_log(
        request.user,
        "GRADUATE_STUDENT",
        f"Student: {student_user.email}",
        f"S.Y. {school_year}",
    )

    return Response({
        "id": student_user.id,
        "status": profile.status,
        "school_year": profile.lifecycle_school_year,
        "graduated_at": profile.graduated_at.isoformat() if profile.graduated_at else None,
        "followup_email_sent_at": (
            profile.followup_email_sent_at.isoformat()
            if profile.followup_email_sent_at
            else None
        ),
        "graduation_email_queued": email_queued,
    })
    
@admin_api(["POST"])
def admin_student_archive(request, user_id):
    User = get_user_model()
    student_user = get_object_or_404(User, pk=user_id, is_staff=False, is_superuser=False)
    profile, _ = StudentProfile.objects.get_or_create(user=student_user)

    now = timezone.now()
    requested_sy = str(request.data.get("school_year", "")).strip()
    school_year = requested_sy or get_school_year(now)

    profile.status = StudentProfile.Status.ARCHIVED
    profile.lifecycle_school_year = school_year
    profile.archived_at = now
    profile.save(update_fields=["status", "lifecycle_school_year", "archived_at"])

    record_audit_log(
        request.user,
        "ARCHIVE_STUDENT",
        f"Student: {student_user.email}",
        f"S.Y. {school_year}",
    )

    return Response({
        "id": student_user.id,
        "status": profile.status,
        "school_year": profile.lifecycle_school_year,
    })


@admin_api(["POST"])
def admin_student_restore(request, user_id):
    User = get_user_model()
    student_user = get_object_or_404(User, pk=user_id, is_staff=False, is_superuser=False)
    profile, _ = StudentProfile.objects.get_or_create(user=student_user)

    profile.status = StudentProfile.Status.STUDENT
    profile.lifecycle_school_year = ""
    profile.graduated_at = None
    profile.archived_at = None
    profile.save(update_fields=[
        "status",
        "lifecycle_school_year",
        "graduated_at",
        "archived_at",
    ])

    record_audit_log(
        request.user,
        "RESTORE_STUDENT",
        f"Student: {student_user.email}",
        "Restored to active students",
    )

    return Response({
        "id": student_user.id,
        "status": profile.status,
    })


def _school_year_from_dt(dt):
    if not dt:
        return None
    local = timezone.localtime(dt) if timezone.is_aware(dt) else dt
    if local.month >= 6:
        return f"{local.year}-{local.year + 1}"
    return f"{local.year - 1}-{local.year}"


@admin_api(["GET"])
def admin_students(request):
    search = str(request.query_params.get("search", "")).strip()
    status_param = str(request.query_params.get("status", "student")).strip().lower()
    strand_param = str(request.query_params.get("strand", "")).strip()
    school_year = str(request.query_params.get("school_year", "")).strip()
    start_date = str(request.query_params.get("start_date", "")).strip()
    end_date = str(request.query_params.get("end_date", "")).strip()

    try:
        page = max(1, int(request.query_params.get("page", 1)))
    except (TypeError, ValueError):
        page = 1

    try:
        page_size = min(100, max(1, int(request.query_params.get("page_size", 10))))
    except (TypeError, ValueError):
        page_size = 10

    User = get_user_model()
    qs = (
        User.objects.filter(is_staff=False, is_superuser=False)
        .select_related("student_profile__enrolled_program")
        .prefetch_related(
            "submissions__strand",
            "submissions__riasec_scores",
            Prefetch(
                "submissions__recommendations",
                queryset=Recommendation.objects.select_related("program").order_by("rank"),
            ),
        )
        .order_by("-date_joined", "-id")
    )

    if hasattr(StudentProfile, "status"):
        if status_param == "alumni":
            qs = qs.filter(student_profile__status=StudentProfile.Status.ALUMNI)
        elif status_param == "archived":
            qs = qs.filter(student_profile__status=StudentProfile.Status.ARCHIVED)
        else:
            qs = qs.filter(
                Q(student_profile__isnull=True)
                | Q(student_profile__status=StudentProfile.Status.STUDENT)
            )

    if status_param in {"alumni", "archived"} and school_year:
        qs = qs.filter(student_profile__lifecycle_school_year=school_year)

    if strand_param:
        strands = [s.strip() for s in strand_param.split(",") if s.strip()]
        if strands:
            strand_q = Q()
            for code in strands:
                strand_q |= Q(submissions__strand__name__icontains=code)
            qs = qs.filter(strand_q).distinct()

    if search:
        qs = qs.filter(
            Q(first_name__icontains=search)
            | Q(last_name__icontains=search)
            | Q(email__icontains=search)
            | Q(submissions__strand__name__icontains=search)
            | Q(submissions__result_id__icontains=search)
        ).distinct()

    if start_date:
        qs = qs.filter(submissions__created_at__date__gte=start_date).distinct()

    if end_date:
        qs = qs.filter(submissions__created_at__date__lte=end_date).distinct()

    paginator = Paginator(qs, page_size)
    try:
        page_obj = paginator.page(page)
    except EmptyPage:
        page_obj = paginator.page(paginator.num_pages or 1)

    min_dt = timezone.make_aware(timezone.datetime.min)
    results = []
    for u in page_obj.object_list:
        subs = sorted(
            u.submissions.all(),
            key=lambda s: (s.created_at or min_dt, s.id),
            reverse=True,
        )

        serialized_subs = []
        for s in subs:
            scores = list(s.riasec_scores.all())
            top_score = max(scores, key=lambda sc: sc.percentage, default=None)
            recs = [
                r.program.name
                for r in s.recommendations.all()
                if r.program and r.program.is_active
            ][:3]
            serialized_subs.append({
                "result_id": s.result_id,
                "strand": s.strand.name if s.strand else None,
                "top_trait": top_score.category if top_score else None,
                "top_programs": recs,
                "created_at": s.created_at.isoformat() if s.created_at else None,
                "school_year": _school_year_from_dt(s.created_at),
            })

        latest_sub = serialized_subs[0] if serialized_subs else None
        full_name = f"{u.first_name} {u.last_name}".strip() or u.first_name or u.email
        profile = getattr(u, "student_profile", None)
        followup_sent_at = getattr(profile, "followup_email_sent_at", None)
        enrolled_program = getattr(profile, "enrolled_program", None)

        results.append({
            "id": u.id,
            "first_name": u.first_name or "",
            "last_name": u.last_name or "",
            "full_name": full_name,
            "email": u.email,
            "status": getattr(profile, "status", None) or StudentProfile.Status.STUDENT,
            "lifecycle_school_year": getattr(profile, "lifecycle_school_year", "") or "",
            "followup_email_sent_at": followup_sent_at.isoformat() if followup_sent_at else None,
            "enrolled_program_name": enrolled_program.name if enrolled_program else "",
            "enrolled_program_other": getattr(profile, "enrolled_program_other", "") or "",
            "strand": latest_sub["strand"] if latest_sub else None,
            "top_recommendation": (
                latest_sub["top_programs"][0]
                if latest_sub and latest_sub["top_programs"]
                else None
            ),
            "submissions": serialized_subs,
        })

    return Response({
        "count": paginator.count,
        "page": page_obj.number,
        "page_size": page_size,
        "total_pages": paginator.num_pages,
        "results": results,
    })