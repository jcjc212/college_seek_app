from django.shortcuts import render
from django.http import JsonResponse

# Create your views here.
def home(request):
    data = {
        'message': 'Welcome to the College Seek App!',
    }

    return JsonResponse(data)

from django.http import JsonResponse
from .models import Program, University

def program_list(request):
    programs = Program.objects.prefetch_related(
        "careers", "universities"
    )
    data = [
        {
            "id": p.id,
            "name": p.name,
            "careers": [c.name for c in p.careers.all()],
            "universities": [
                {"id": u.id, "name": u.name, "city": u.city}
                for u in p.universities.all()
            ],
        }
        for p in programs
    ]
    return JsonResponse(data, safe=False)
    


def university_list(request):
    universities = University.objects.prefetch_related(
        "programs", 
        "requirements", 
        "admission_periods"
    )

    data = [
        {
            "id": u.id,
            "name": u.name,
            "address": u.address,
            "barangay": u.barangay,
            "city": u.city,
            "province": u.province,
            "email": u.email,
            "phone": u.phone,
            "website": u.website,
            "facebook": u.facebook,
            "min_tuition": u.min_tuition,
            "max_tuition": u.max_tuition,
            "scholarship_available": u.scholarship_available,
            "programs": [
                p.name for p in u.programs.all()
            ],
            "admission_requirements": [
                r.name for r in u.requirements.all()
            ],
            "admission_periods": [
                {"start_date": ap.start_date, "end_date": ap.end_date}
                for ap in u.admission_periods.all()
            ],
        }

        for u in universities
    ]
    return JsonResponse(data, safe=False)