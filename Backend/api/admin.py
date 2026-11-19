from django.contrib import admin
from .models import Program, University, UniversityProgram, RiasecQuestion,  Strand, Subject, StrandSubject

admin.site.register(Program)
admin.site.register(University)
admin.site.register(UniversityProgram)
admin.site.register(RiasecQuestion)
admin.site.register(Strand)
admin.site.register(Subject)
admin.site.register(StrandSubject)