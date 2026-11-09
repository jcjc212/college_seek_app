from django.contrib import admin
from .models import Program, Career, University, UniversityProgram, AdmissionPeriod, AdmissionRequirement

admin.site.register(Program)
admin.site.register(Career)
admin.site.register(University)
admin.site.register(UniversityProgram)
admin.site.register(AdmissionPeriod)
admin.site.register(AdmissionRequirement)