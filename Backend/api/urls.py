
from django.contrib import admin
from django.urls import path
from . import views

urlpatterns = [
    path('', views.home),
    path("programs/", views.program_list),
    path("universities/", views.university_list),
]
