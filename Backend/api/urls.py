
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
    path("scan-report-card/", views.scan_report_card),
    path(
    "results/<str:result_id>/email/",
    views.email_result,
),
path("admin/", include("api.admin_urls")),

]
