from django.shortcuts import render
from django.http import JsonResponse

# Create your views here.
def home(request):
    data = {
        'message': 'Welcome to the College Seek App!',
    }

    return JsonResponse(data)

from django.http import JsonResponse
from .models import Program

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