from django.urls import path, include
from . import views

urlpatterns = [
    path("programs/", views.program_list),
    path("universities/", views.university_list),
    path("riasecquestion/", views.riasec_question_list),
    path("strands/", views.strand_list),
    path("subjects/", views.subject_list),
    path("submissions/", views.submit_assessment),
    path("results/<str:result_id>/", views.result_detail),
    path("results/<str:result_id>/email/", views.email_result),
    path("scan-report-card/", views.scan_report_card),
    path("auth/signup/", views.signup),
    path("auth/login/", views.login_view),
    path("auth/me/", views.me),
    path("auth/logout/", views.logout_view),
    path("auth/my-results/", views.my_results),
    path("auth/enrolled-program/", views.my_enrolled_program),
    path("admin/", include("api.admin_urls")),
    path("programs/active/", views.active_programs_list),
    path("auth/enrolled-program/", views.my_enrolled_program),
    path("auth/password-reset/", views.password_reset_request, name="student-password-reset"),
    path("auth/password-reset-confirm/", views.password_reset_confirm, name="student-password-reset-confirm"),
]