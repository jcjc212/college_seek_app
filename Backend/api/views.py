import os
import tempfile
import time
import traceback
from io import BytesIO
from xml.sax.saxutils import escape
from django.shortcuts import render, get_object_or_404
from django.http import JsonResponse
from django.db import transaction
from django.db.models.functions import Lower
from rest_framework import viewsets
from rest_framework.decorators import api_view, parser_classes, throttle_classes
from rest_framework.throttling import AnonRateThrottle
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework import status
from .serializers import UniversitySerializer, ProgramSerializer, SubmissionInput, GradeInput, RiasecAnswerInput
from .models import Program, University, RiasecQuestion, Strand, Subject, StrandSubject,  Submission, RiasecAnswer, AcademicInformation, RiasecScore, Recommendation
from .recommend import rank_programs
from django.contrib.auth import get_user_model
from rest_framework.authtoken.models import Token
from rest_framework.authentication import TokenAuthentication, SessionAuthentication
from rest_framework.decorators import (
    api_view, parser_classes, permission_classes,
    authentication_classes, throttle_classes,
)
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.throttling import AnonRateThrottle
from .ocr_service import (
    extract_document,
    extract_subject_rows,
    match_subjects,
)
from django.core.mail import EmailMessage
from django.core.validators import validate_email
from django.core.exceptions import ValidationError
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)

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
    authentication_classes = [TokenAuthentication, SessionAuthentication]
    permission_classes = [IsAdminUser]
    queryset = University.objects.all().order_by(Lower("name"))
    serializer_class = UniversitySerializer

class ProgramViewSet (viewsets.ModelViewSet):
    authentication_classes = [TokenAuthentication, SessionAuthentication]
    permission_classes = [IsAdminUser]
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
            AcademicInformation(
                submission=submission,
                subject=g["subject"],
                 grade=g["grade_band"],
            )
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


class ScanThrottle(AnonRateThrottle):
    rate = "10/hour"

@api_view(["POST"])
@parser_classes([MultiPartParser, FormParser])
@throttle_classes([ScanThrottle])
def scan_report_card(request):
    uploaded_file = request.FILES.get("file")
    strand_id = request.data.get("strand")

    if not uploaded_file:
        return Response(
            {"error": "Please upload a report card."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not strand_id or not strand_id.isdigit():
        return Response(
            {"error": "Please select a valid strand."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    allowed_types = ["image/jpeg", "image/png", "application/pdf"]

    if uploaded_file.content_type not in allowed_types:
        return Response(
            {"error": "Only JPG, PNG, and PDF files are supported."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if uploaded_file.size > 10 * 1024 * 1024:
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
            delete=False,
        ) as temp_file:
            for chunk in uploaded_file.chunks():
                temp_file.write(chunk)

            temp_path = temp_file.name

        pages = extract_document(temp_path)

        extracted_subjects = extract_subject_rows(pages)

        database_subjects = Subject.objects.filter(
            strands__id=int(strand_id),
        ).distinct()

        print("\n========== SUBJECT DATABASE CHECK ==========")

        print("Selected strand:", strand_id)

        for subject in database_subjects:
            print(
                f"ID: {subject.id} | "
                f"Name: {subject.name} | "
                f"Grade Level: {subject.grade_level}"
            )

        print("============================================")

        level_by_id = {subject.id: subject.grade_level for subject in database_subjects}

        matched_subjects = match_subjects(extracted_subjects, database_subjects)

        seen = set()
        subjects = []

        for item in matched_subjects:
            if item["matched"]:
                if item["subject_id"] in seen:
                    continue
                seen.add(item["subject_id"])
                item["grade_band"] = categorize_grade(item["grade"]).value
                item["grade_level"] = level_by_id.get(item["subject_id"])
            else:
                item["grade_band"] = None
                item["grade_level"] = None
            subjects.append(item)

        return Response({
            "message": "Document scanned successfully.",
            "subjects": subjects,
            "unmatched_count": sum(1 for item in subjects if not item["matched"]),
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


def generate_result_pdf(submission):
    buffer = BytesIO()

    document = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=40,
        leftMargin=40,
        topMargin=40,
        bottomMargin=40,
    )

    styles = getSampleStyleSheet()

    title_style = ParagraphStyle(
        "CustomTitle",
        parent=styles["Title"],
        alignment=TA_CENTER,
        textColor=colors.HexColor("#6d8517"),
        spaceAfter=15,
    )

    story = []

    # Title
    story.append(
        Paragraph("College Seek-App Results", title_style)
    )

    story.append(
        Paragraph(
            f"<b>Result ID:</b> {escape(submission.result_id)}",
            styles["Normal"],
        )
    )

    story.append(Spacer(1, 20))

    # RIASEC scores
    story.append(
        Paragraph("RIASEC Assessment Scores", styles["Heading2"])
    )

    score_rows = [
        ["Category", "Score"]
    ]

    score_rows.extend([
        [
            CATEGORY_NAMES.get(score.category, score.category),
            f"{score.percentage}%",
        ]
        for score in submission.riasec_scores.all().order_by(
            "category"
        )
    ])

    score_table = Table(
        score_rows,
        colWidths=[3.5 * inch, 2 * inch],
    )

    score_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#a8e980")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.black),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
        ("PADDING", (0, 0), (-1, -1), 8),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
    ]))

    story.append(score_table)
    story.append(Spacer(1, 20))

    # Recommended programs
    story.append(
        Paragraph("Recommended Programs", styles["Heading2"])
    )

    recommendations = submission.recommendations.select_related(
        "program"
    ).prefetch_related(
        "program__universities"
    ).order_by("rank")

    for recommendation in recommendations:
        program = recommendation.program

        story.append(
            Paragraph(
                f"{recommendation.rank}. {escape(program.name)}",
                styles["Heading3"],
            )
        )

        careers = [
            escape(career)
            for career in split_lines(program.career)
        ]

        if careers:
            story.append(
                Paragraph(
                    "<b>Possible Careers:</b> "
                    + ", ".join(careers),
                    styles["Normal"],
                )
            )

        universities = program.universities.all()

        if universities.exists():
            story.append(
                Paragraph(
                    "<b>Associated Universities:</b>",
                    styles["Normal"],
                )
            )

            for university in universities:
                university_name = escape(university.name)
                university_address = escape(
                    university.address or "Address not available"
                )

                story.append(
                    Paragraph(
                        f"- {university_name}<br/>"
                        f"Address: {university_address}",
                        styles["Normal"],
                    )
                )

        story.append(Spacer(1, 12))

    document.build(story)

    pdf = buffer.getvalue()
    buffer.close()

    return pdf

@api_view(["POST"])
def email_result(request, result_id):
    email = request.data.get("email", "").strip()

    if not email:
        return Response(
            {"error": "Email address is required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        validate_email(email)
    except ValidationError:
        return Response(
            {"error": "Please provide a valid email address."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    submission = get_object_or_404(
        Submission,
        result_id=result_id,
    )

    try:
        pdf_file = generate_result_pdf(submission)

        message = EmailMessage(
            subject="Your College Seek-App Assessment Results",
            body=(
                "Hello!\n\n"
                "Thank you for using College Seek-App.\n"
                "Attached is a PDF copy of your assessment results.\n\n"
                f"Result ID: {submission.result_id}\n\n"
                "Best regards,\n"
                "College Seek-App"
            ),
            from_email=None,
            to=[email],
        )

        message.attach(
            f"College_Seek_Results_{submission.result_id}.pdf",
            pdf_file,
            "application/pdf",
        )

        message.send(fail_silently=False)

        return Response(
            {"message": "Your results have been sent successfully."},
            status=status.HTTP_200_OK,
        )

    except Exception as error:

     traceback.print_exc()

    return Response(
        {"error": "Unable to send your results. Please try again later."},
        status=status.HTTP_500_INTERNAL_SERVER_ERROR,
    )

class LoginThrottle(AnonRateThrottle):
    rate = "10/min"          # slows down password guessing


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
@throttle_classes([LoginThrottle])
def admin_login(request):
    identifier = str(request.data.get("email", "")).strip()
    password = str(request.data.get("password", ""))
    fail = Response({"detail": "Invalid email or password."},
                    status=status.HTTP_401_UNAUTHORIZED)
    if not identifier or not password:
        return fail

    User = get_user_model()
    user = (
        User.objects.filter(email__iexact=identifier).first()
        or User.objects.filter(username__iexact=identifier).first()
    )
    if (user is None or not user.is_active or not user.is_staff
            or not user.check_password(password)):
        return fail

    token, _ = Token.objects.get_or_create(user=user)
    return Response({
        "token": token.key,
        "user": {"id": user.id, "username": user.username, "email": user.email},
    })


@api_view(["POST"])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def admin_logout(request):
    Token.objects.filter(user=request.user).delete()
    return Response(status=status.HTTP_204_NO_CONTENT)