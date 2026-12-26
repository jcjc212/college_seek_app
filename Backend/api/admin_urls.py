from django.urls import include, path
from rest_framework.routers import SimpleRouter

from . import admin_views

router = SimpleRouter()
router.register(r"universities", admin_views.UniversityViewSet, basename="admin-university")
router.register(r"programs", admin_views.ProgramViewSet, basename="admin-program")

urlpatterns = [
    path("login/", admin_views.admin_login),
    path("logout/", admin_views.admin_logout),
    path("forgot-password/", admin_views.forgot_password),
    path("reset-password/", admin_views.reset_password),
    path("dashboard/", admin_views.dashboard),
    path("analytics/", admin_views.admin_analytics, name="admin-analytics"),
    path("profile/", admin_views.profile),
    path("profile/password/", admin_views.change_password),
    path("users/", admin_views.admin_users),
    path("students/", admin_views.admin_students),
    path("students/<int:user_id>/graduate/", admin_views.admin_student_graduate),
    path("students/<int:user_id>/archive/", admin_views.admin_student_archive),
    path("students/<int:user_id>/restore/", admin_views.admin_student_restore),
    path("users/<int:user_id>/", admin_views.admin_user_detail),
    path("audit-logs/", admin_views.audit_logs),
    path("", include(router.urls)),
    path("submissions/", admin_views.submission_list),
    path("submissions/bulk-delete/", admin_views.submission_bulk_delete),
    path("submissions/<str:result_id>/", admin_views.submission_detail),
    path("model/retrain/", admin_views.retrain_model),
    path("students/<int:user_id>/graduate/", admin_views.admin_student_graduate),
]