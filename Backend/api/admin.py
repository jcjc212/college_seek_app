from django.contrib import admin
from .models import Program, University, UniversityProgram, RiasecQuestion, RiasecAnswer, RiasecScore,  Strand, Subject, StrandSubject, AcademicInformation, Recommendation 

admin.site.register(Program)
admin.site.register(University)
admin.site.register(UniversityProgram)
admin.site.register(RiasecQuestion)
admin.site.register(Strand)
admin.site.register(Subject)
admin.site.register(StrandSubject)
admin.site.register(RiasecAnswer)
admin.site.register(RiasecScore)
admin.site.register(AcademicInformation)
admin.site.register(Recommendation)