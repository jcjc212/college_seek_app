from django.shortcuts import render
from django.http import JsonResponse
from rest_framework import viewsets
from .serializers import UniversitySerializer, ProgramSerializer
from .models import Program, University, RiasecQuestion, Strand, Subject, StrandSubject

def program_list(request):
    programs = Program.objects.prefetch_related(
         "universities"
    )
    data = [
        {
            "id": p.id,
            "name": p.name,
            "career": [
                c.strip()
                for c in (p.career or "").replace(",", "\n").split("\n")
                if c.strip()
            ],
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
            "admission_requirements": u.admission_requirements or "",
        }

        for u in universities
    ]
    return JsonResponse(data, safe=False)

def riasec_question_list(request):
    rq = RiasecQuestion.objects.all()
    category = request.GET.get("category")
    if category:
        rq = rq.filter(category=category.upper())
    return JsonResponse(list(rq.values("id", "question", "category")), safe=False)


def strand_list(request):
    return JsonResponse(list(Strand.objects.values("id", "name")), safe=False)

def subject_list(request):
    rq = Subject.objects.all()
    strand_id = request.GET.get("strand")
    grade_level = request.GET.get("grade_level")

    if strand_id:
        rq = rq.filter(strands__id=strand_id)
    if grade_level:
        rq = rq.filter(grade_level=grade_level)

    return JsonResponse(
        list(rq.values("id", "name", "grade_level", "category").distinct()), safe=False
    )

class UniversityViewSet(viewsets.ModelViewSet):
    queryset = University.objects.all()
    serializer_class = UniversitySerializer

class ProgramViewSet (viewsets.ModelViewSet):
    queryset = Program.objects.prefetch_related("universities__programs")
    serializer_class = ProgramSerializer