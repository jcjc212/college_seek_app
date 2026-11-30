import os
import tempfile
import time
from django.shortcuts import render, get_object_or_404
from django.http import JsonResponse
from django.db import transaction
from django.db.models.functions import Lower
from rest_framework import viewsets
from rest_framework.decorators import api_view,  parser_classes
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework import status
from .serializers import UniversitySerializer, ProgramSerializer, SubmissionInput, GradeInput, RiasecAnswerInput
from .models import Program, University, RiasecQuestion, Strand, Subject, StrandSubject,  Submission, RiasecAnswer, AcademicInformation, RiasecScore, Recommendation
from .recommend import rank_programs
from .ocr_service import extract_document

@api_view(["GET"])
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
    

@api_view(["GET"])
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

    if strand_id and strand_id.isdigit():
        rq = rq.filter(strands__id=int(strand_id))
    if grade_level in ("11", "12"):
        rq = rq.filter(grade_level=int(grade_level))

    return JsonResponse(
        list(rq.values("id", "name", "grade_level", "category").distinct()), safe=False
    )

class UniversityViewSet(viewsets.ModelViewSet):
    queryset = University.objects.all().order_by(Lower("name"))
    serializer_class = UniversitySerializer

class ProgramViewSet (viewsets.ModelViewSet):

    queryset = Program.objects.prefetch_related("universities__programs").order_by(Lower("name"))
    serializer_class = ProgramSerializer
@api_view(["POST"])
def submit_assessment(request):
    serializer = SubmissionInput(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data

    with transaction.atomic():
        submission = Submission.objects.create(strand=data["strand"])

        RiasecAnswer.objects.bulk_create([
            RiasecAnswer(submission=submission, question=a["question"], value=a["value"])
            for a in data["riasec_answers"]
        ])
        AcademicInformation.objects.bulk_create([
            AcademicInformation(submission=submission, subject=g["subject"], grade=g["grade"])
            for g in data.get("grades", [])
        ])

        by_category = {}
        for a in data["riasec_answers"]:
            by_category.setdefault(a["question"].category, []).append(a["value"])
        scores = {c: round(sum(v) / (len(v) * 5) * 100) for c, v in by_category.items()}

        RiasecScore.objects.bulk_create([
            RiasecScore(submission=submission, category=c, percentage=p)
            for c, p in scores.items()
        ])

        Recommendation.objects.bulk_create([
            Recommendation(submission=submission, program=p, rank=i)
            for i, p in enumerate(rank_programs(scores), start=1)
        ])

    return Response({"result_id": submission.result_id}, status=status.HTTP_201_CREATED)

LETTER_ORDER = ["R", "I", "A", "S", "E", "C"]

CATEGORY_NAMES = {
    "R": "Realistic",
    "I": "Investigative",
    "A": "Artistic",
    "S": "Social",
    "E": "Enterprising",
    "C": "Conventional"
}


def split_lines(text):
    return [l.strip() for l in (text or "").splitlines() if l.strip()]


def result_detail(request, result_id):
    submission = get_object_or_404(Submission, result_id=result_id)

    score_rows = sorted(
        submission.riasec_scores.all(),
        key=lambda s: LETTER_ORDER.index(s.category)
    )

    values = [s.percentage for s in score_rows]
    top, low = (max(values), min(values)) if values else (None, None)

    riasec = [
        {
            "letter": s.category,
            "category": CATEGORY_NAMES[s.category],
            "percentage": s.percentage,
            "is_highest": s.percentage == top,
            "is_lowest": s.percentage == low,
        }
        for s in score_rows
    ]

    recs = submission.recommendations.select_related(
        "program"
    ).prefetch_related(
        "program__universities"
    )

    programs = [
        {
            "id": r.program.id,
            "rank": r.rank,
            "name": r.program.name,
            "career": split_lines(r.program.career),
            "universities": [
                {
                    "id": u.id,
                    "name": u.name,
                    "address": u.address,
                    "barangay": u.barangay,
                    "city": u.city,
                    "email": u.email,
                    "phone": u.phone,
                    "website": u.website,
                    "facebook": u.facebook,
                    "min_tuition": u.min_tuition,
                    "max_tuition": u.max_tuition,
                    "scholarship_available": u.scholarship_available,
                    "admission_requirements": split_lines(
                        u.admission_requirements
                    ),
                }
                for u in r.program.universities.all()
            ],
        }
        for r in recs
    ]

    return JsonResponse({
        "result_id": submission.result_id,
        "riasec": riasec,
        "programs": programs
    })


@api_view(["POST"])
@parser_classes([MultiPartParser, FormParser])
def scan_report_card(request):
    uploaded_file = request.FILES.get("file")

    if not uploaded_file:
        return Response(
            {"error": "Please upload a report card."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    allowed_types = ["image/jpeg", "image/png", "application/pdf"]

    if uploaded_file.content_type not in allowed_types:
        return Response(
            {"error": "Only JPG, PNG, and PDF files are supported."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    max_size = 10 * 1024 * 1024  # 10 MB

    if uploaded_file.size > max_size:
        return Response(
            {"error": "File must not exceed 10 MB."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    extension = os.path.splitext(uploaded_file.name)[1].lower()

    if extension not in [".jpg", ".jpeg", ".png", ".pdf"]:
        return Response(
            {"error": "Invalid file extension."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    temp_path = None

    try:
        with tempfile.NamedTemporaryFile(
            suffix=extension,
            delete=False
        ) as temp_file:

            for chunk in uploaded_file.chunks():
                temp_file.write(chunk)

            temp_path = temp_file.name

        pages = extract_document(temp_path)

        return Response({
            "message": "Document scanned successfully.",
            "pages": pages,
        })

    except Exception as error:
        print("OCR processing error:", error)

        return Response(
            {"error": "Unable to process this document."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)
