from django.contrib import admin
from django.urls import path
from . import views

urlpatterns = [
    path("programs/", views.program_list),
    path("universities/", views.university_list),
    path("riasecquestion/", views.riasec_question_list),
    path("strands/", views.strand_list),
    path("subjects/", views.subject_list),
]
