from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views
from . import admin_views

router = DefaultRouter()
router.register(r'universities', views.UniversityViewSet, basename='admin-university')
router.register(r"programs", views.ProgramViewSet, basename='admin-program')
urlpatterns = [
    path("programs/", views.program_list),
    path("universities/", views.university_list),
    path("riasecquestion/", views.riasec_question_list),
    path("strands/", views.strand_list),
    path("subjects/", views.subject_list),
    path("admin/dashboard/", admin_views.dashboard),
    path("admin/", include(router.urls)),
    path("submissions/", views.submit_assessment),
    path("results/<str:result_id>/", views.result_detail),
    path("scan-report-card/", views.scan_report_card),
    path(
    "results/<str:result_id>/email/",
    views.email_result,
),
path("admin/login/", views.admin_login),
path("admin/logout/", views.admin_logout),
]
