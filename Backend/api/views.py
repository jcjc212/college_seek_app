import os
import tempfile
import time
import traceback
import base64
import requests
import difflib
import dns.exception
import dns.resolver
from django.conf import settings
from io import BytesIO
from xml.sax.saxutils import escape
from django.shortcuts import render, get_object_or_404
from django.http import JsonResponse, request
from django.db import transaction
from django.db.models import Prefetch
from rest_framework.decorators import api_view, parser_classes, throttle_classes
from rest_framework.throttling import AnonRateThrottle
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework import status
from .serializers import SubmissionInput, GradeInput, RiasecAnswerInput
from .models import (
    Program,
    University,
    RiasecQuestion,
    Strand,
    Subject,
    StrandSubject,
    Submission,
    RiasecAnswer,
    AcademicInformation,
    RiasecScore,
    Recommendation,
    categorize_grade,
    StudentProfile,
)
from .recommend import rank_programs, compute_grade_averages
from .ocr_service import (
    extract_document,
    extract_subject_rows,
    match_subjects,
)
from django.core.validators import EmailValidator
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
    KeepTogether,
)
import re
from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers, status
from rest_framework.authentication import TokenAuthentication
from rest_framework.authtoken.models import Token
from rest_framework.decorators import (
    api_view,
    authentication_classes,
    permission_classes,
    throttle_classes,
)
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from django.utils import timezone
from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode
from rest_framework.decorators import api_view, authentication_classes, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from django.utils.encoding import force_str
from django.utils.http import urlsafe_base64_decode

@api_view(["GET"])
def program_list(request):
    programs = Program.objects.filter(is_active=True).prefetch_related(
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
    try:
        active_programs = Program.objects.filter(is_active=True)
        universities = (
            University.objects.filter(programs__is_active=True)
            .distinct()
            .prefetch_related(
                Prefetch("programs", queryset=active_programs),
            )
        )
        data = [
            {
                "id": u.id,
                "name": u.name,
                "type": u.type,
                "address": u.address,
                "barangay": u.barangay,
                "city": u.city,
                "province": u.province,
                "latitude": u.latitude,
                "longitude": u.longitude,
                "email": u.email,
                "phone": u.phone,
                "website": u.website,
                "facebook": u.facebook,
                "scholarship_available": u.scholarship_available,
                "programs": [p.name for p in u.programs.all()],
                "admission_requirements": u.admission_requirements or "",
            }
            for u in universities
        ]
        return JsonResponse(data, safe=False)
    except Exception as exc:
        print("UNIVERSITY_LIST_ERROR:", traceback.format_exc(), flush=True)
        return Response(
            {"error": str(exc)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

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




GRADE_RANGE_MIDPOINTS = {
    "90-100": 95.0,
    "90 – 100": 95.0,
    "90–100": 95.0,
    "85-89": 87.0,
    "85 – 89": 87.0,
    "85–89": 87.0,
    "80-84": 82.0,
    "80 – 84": 82.0,
    "80–84": 82.0,
    "75-79": 77.0,
    "75 – 79": 77.0,
    "75–79": 77.0,
    "below-75": 72.0,
    "Below 75": 72.0,
    "below 75": 72.0,
}


def _grade_to_midpoint(grade_band):
    if grade_band is None:
        return None
    text = str(grade_band).strip()
    if not text:
        return None
    if text in GRADE_RANGE_MIDPOINTS:
        return GRADE_RANGE_MIDPOINTS[text]
    try:
        numeric = float(text)
    except ValueError:
        return None
    if numeric >= 90:
        return 95.0
    if numeric >= 85:
        return 87.0
    if numeric >= 80:
        return 82.0
    if numeric >= 75:
        return 77.0
    return 70.0


def _entered_grade_average(grades_list):
    midpoints = [
        mp
        for g in (grades_list or [])
        if (mp := _grade_to_midpoint(g.get("grade_band") if isinstance(g, dict) else getattr(g, "grade_band", None))) is not None
    ]
    if not midpoints:
        return None
    return round(sum(midpoints) / len(midpoints), 2)


@api_view(["POST"])
@authentication_classes([TokenAuthentication])
def submit_assessment(request):
    raw_data = request.data.copy() if hasattr(request.data, "copy") else dict(request.data)
    owner = request.user if getattr(request.user, "is_authenticated", False) else None

    if isinstance(raw_data.get("grades"), list):
        valid_subject_ids = set(Subject.objects.values_list("id", flat=True))
        sanitized_grades = []
        for item in raw_data["grades"]:
            if not isinstance(item, dict):
                continue
            subj_id = item.get("subject")
            band = item.get("grade_band")
            if band is None or str(band).strip() == "":
                continue
            try:
                subj_int = int(subj_id)
            except (TypeError, ValueError):
                continue
            if subj_int in valid_subject_ids:
                sanitized_grades.append({
                    "subject": subj_int,
                    "grade_band": str(band).strip(),
                })
        raw_data["grades"] = sanitized_grades

    serializer = SubmissionInput(data=raw_data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data

    strand = data["strand"]
    validated_grades = data.get("grades", [])
    submitted_subject_ids = {g["subject"].id for g in validated_grades}

    required_g11_ids = set(
        Subject.objects.filter(strands=strand, grade_level=11).values_list("id", flat=True)
    )
    missing_g11_ids = required_g11_ids - submitted_subject_ids
    if missing_g11_ids:
        return Response(
            {
                "grades": [
                    f"All Grade 11 subjects are required ({len(missing_g11_ids)} missing)."
                ]
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        with transaction.atomic():
            submission = Submission.objects.create(strand=strand, user=owner)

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
                for g in validated_grades
            ])

            by_category = {}
            for a in data["riasec_answers"]:
                by_category.setdefault(a["question"].category, []).append(a["value"])

            scores = {
                c: round(sum(v) / (len(v) * 4) * 100) if v else 0
                for c, v in by_category.items()
            }
            riasec_sums = {c: sum(v) for c, v in by_category.items()}

            RiasecScore.objects.bulk_create([
                RiasecScore(submission=submission, category=c, percentage=p)
                for c, p in scores.items()
            ])

            grade_avgs = compute_grade_averages(validated_grades)

            ranked_programs = rank_programs(
                riasec_sums,
                strand_name=submission.strand.name if submission.strand else "",
                grade_averages=grade_avgs,
            )
            Recommendation.objects.bulk_create([
                Recommendation(submission=submission, program=p, rank=i)
                for i, p in enumerate(ranked_programs, start=1)
            ])

        return Response({"result_id": submission.result_id}, status=status.HTTP_201_CREATED)

    except Exception as exc:
        print("SUBMIT_ASSESSMENT_ERROR:", traceback.format_exc(), flush=True)
        return Response(
            {"error": str(exc)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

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

def _normalize_result_id(raw_id):
    cleaned = re.sub(r"^result\s*id\s*:?\s*", "", (raw_id or "").strip(), flags=re.IGNORECASE)
    return cleaned.strip().upper()


@api_view(["GET"])
def result_detail(request, result_id):
    normalized_id = _normalize_result_id(result_id)
    if not normalized_id:
        return Response({"detail": "Result ID not found."}, status=status.HTTP_404_NOT_FOUND)

    try:
        submission = Submission.objects.get(result_id__iexact=normalized_id)
    except (Submission.DoesNotExist, ValidationError):
        return Response({"detail": "Result ID not found."}, status=status.HTTP_404_NOT_FOUND)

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

    recs = submission.recommendations.filter(
        program__is_active=True
    ).select_related(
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
                    "type": u.type,
                    "address": u.address,
                    "barangay": u.barangay,
                    "city": u.city, "latitude": u.latitude, "longitude": u.longitude,
                    "email": u.email,
                    "phone": u.phone,
                    "website": u.website,
                    "facebook": u.facebook,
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
            if not item["matched"]:
                continue
            if item["subject_id"] in seen:
                continue
            seen.add(item["subject_id"])
            item["grade_band"] = (
                categorize_grade(item["grade"]).value 
                if item["grade"] is not None 
                else None
            )
            item["grade_level"] = level_by_id.get(item["subject_id"])
            subjects.append(item)

        return Response({
            "message": "Document scanned successfully.",
            "subjects": subjects,
            "unmatched_count": 0,
        })

    except Exception as exc:
        print("SCAN_REPORT_CARD_ERROR:", traceback.format_exc(), flush=True)

        return Response(
            {"error": "An error occurred while scanning the report card. Please try again."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)


def generate_result_pdf(submission):
    buffer = BytesIO()

    GREEN = colors.HexColor("#3f5b0b")
    DARK_GREEN = colors.HexColor("#6d8517")
    LIGHT_GREEN = colors.HexColor("#a8e980")
    PALE_GREEN = colors.HexColor("#f4f8ed")
    YELLOW = colors.HexColor("#f8da45")
    TEXT = colors.HexColor("#333333")
    MUTED = colors.HexColor("#666666")
    BORDER = colors.HexColor("#d6d6d6")

    logo_path = os.path.join( settings.BASE_DIR,
        "api",
        "assets",
        "logo.png"
    )

    document = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=40,
        leftMargin=40,
        topMargin=75,
        bottomMargin=60,
        title="College Seek-App Results",
        author="College Seek-App",
    )

    styles = getSampleStyleSheet()

    title_style = ParagraphStyle(
        "CustomTitle",
        parent=styles["Title"],
        fontName="Helvetica-Bold",
        fontSize=19,
        leading=23,
        alignment=TA_CENTER,
        textColor=GREEN,
        spaceAfter=6,
    )

    subtitle_style = ParagraphStyle(
        "Subtitle",
        parent=styles["Normal"],
        fontSize=9,
        alignment=TA_CENTER,
        textColor=MUTED,
        spaceAfter=18,
    )

    section_style = ParagraphStyle(
        "SectionHeading",
        parent=styles["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=13,
        leading=17,
        textColor=GREEN,
        spaceBefore=10,
        spaceAfter=10,
    )

    program_style = ParagraphStyle(
        "ProgramHeading",
        parent=styles["Heading3"],
        fontName="Helvetica-Bold",
        fontSize=11,
        leading=15,
        textColor=DARK_GREEN,
        spaceBefore=8,
        spaceAfter=5,
    )

    normal_style = ParagraphStyle(
        "CustomNormal",
        parent=styles["Normal"],
        fontSize=9,
        leading=14,
        textColor=TEXT,
        spaceAfter=4,
    )

    card_title_style = ParagraphStyle(
        "UniversityCardTitle",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=11,
        leading=14,
        textColor=GREEN,
        spaceAfter=5,
    )

    card_detail_style = ParagraphStyle(
        "UniversityCardDetails",
        parent=styles["Normal"],
        fontSize=8.5,
        leading=13,
        textColor=TEXT,
    )

    link_style = ParagraphStyle(
        "UniversityLinks",
        parent=styles["Normal"],
        fontSize=8.5,
        leading=13,
        textColor=DARK_GREEN,
    )

    small_style = ParagraphStyle(
        "SmallText",
        parent=styles["Normal"],
        fontSize=8,
        leading=11,
        textColor=MUTED,
    )

    instruction_style = ParagraphStyle(
        "InstructionStyle",
        parent=styles["Normal"],
        fontSize=8.5,
        leading=13,
        textColor=TEXT,
    )

    story = []

    def make_link(label, url):
        if not url:
            return None

        url = str(url).strip()

        if not url:
            return None

        if not url.startswith(("http://", "https://")):
            url = "https://" + url

        safe_url = escape(url, {'"': "&quot;"})

        return Paragraph(
            f'<link href="{safe_url}" color="#6d8517">'
            f'<u>{escape(label)}</u></link>',
            link_style,
        )

    def university_card(university):
        university_name = escape(
            str(university.name or "University")
        )

        university_address = escape(
            str(university.address or "Address not available")
        )

        classification = (
            getattr(university, "ownership", None)
            or getattr(university, "institution_type", None)
            or getattr(university, "type", None)
        )

        card_content = []

        # University name
        card_content.append(
            Paragraph(university_name, card_title_style)
        )

        # Address
        card_content.append(
            Paragraph(
                f"<b>Address:</b> {university_address}",
                card_detail_style,
            )
        )

        # Classification, if available
        if classification:
            card_content.append(
                Paragraph(
                    f"<b>Classification:</b> "
                    f"{escape(str(classification))}",
                    card_detail_style,
                )
            )

        # Website link
        website = make_link(
            "Visit University Website",
            getattr(university, "website", None),
        )

        if website:
            card_content.append(website)

        # Facebook link
        facebook = make_link(
            "Visit Facebook Page",
            getattr(university, "facebook", None),
        )

        if facebook:
            card_content.append(facebook)

        # Card layout
        card = Table(
            [[card_content]],
            colWidths=[document.width],
        )

        card.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), PALE_GREEN),
            ("BOX", (0, 0), (-1, -1), 0.8, BORDER),
            ("LINEBEFORE", (0, 0), (0, -1), 3, DARK_GREEN),
            ("LEFTPADDING", (0, 0), (-1, -1), 13),
            ("RIGHTPADDING", (0, 0), (-1, -1), 13),
            ("TOPPADDING", (0, 0), (-1, -1), 11),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 11),
        ]))

        return card

    story.append(
        Paragraph(
            "COLLEGE SEEK-APP",
            title_style,
        )
    )

    story.append(
        Paragraph(
            "Program and University Recommendation Results",
            subtitle_style,
        )
    )

    story.append(
        Paragraph(
            f"<b>Result ID:</b> "
            f"{escape(str(submission.result_id))}",
            normal_style,
        )
    )

    story.append(Spacer(1, 15))

    story.append(
        Paragraph("RIASEC Assessment Scores", section_style)
    )

    score_rows = [
        ["CATEGORY", "SCORE"]
    ]

    score_rows.extend([
        [
            CATEGORY_NAMES.get(
                score.category,
                score.category
            ),
            f"{score.percentage}%",
        ]
        for score in submission.riasec_scores.all().order_by(
            "category"
        )
    ])

    score_table = Table(
        score_rows,
        colWidths=[
            document.width * 0.65,
            document.width * 0.35,
        ],
    )

    score_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), GREEN),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("GRID", (0, 0), (-1, -1), 0.5, BORDER),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [
            colors.white,
            PALE_GREEN,
        ]),
        ("ALIGN", (1, 0), (1, -1), "CENTER"),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 9),
        ("RIGHTPADDING", (0, 0), (-1, -1), 9),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
    ]))

    story.append(score_table)
    story.append(Spacer(1, 18))

    instruction_content = [
        Paragraph(
            "Note: To visit a university's official website or Facebook page, "
            "simply click or tap the green underlined links provided "
            "in each university card.<br/>"
            "<font color='#666666'>"
            "Mobile users: If the links do not respond in your PDF preview, "
            "open the downloaded PDF using a PDF reader or your browser."
            "</font>",
            instruction_style,
        ),
    ]

    instruction_card = Table(
        [[instruction_content]],
        colWidths=[document.width],
    )

    instruction_card.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), PALE_GREEN),
        ("BOX", (0, 0), (-1, -1), 0.7, BORDER),
        ("LINEBEFORE", (0, 0), (0, -1), 3, YELLOW),
        ("LEFTPADDING", (0, 0), (-1, -1), 12),
        ("RIGHTPADDING", (0, 0), (-1, -1), 12),
        ("TOPPADDING", (0, 0), (-1, -1), 10),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
    ]))

    story.append(instruction_card)
    story.append(Spacer(1, 18))

    story.append(
        Paragraph("Recommended Programs", section_style)
    )

    recommendations = (
        submission.recommendations
        .select_related("program")
        .prefetch_related("program__universities")
        .order_by("rank")
    )

    for recommendation in recommendations:
        program = recommendation.program

        program_heading = Paragraph(
            f"{recommendation.rank}. {escape(program.name)}",
            program_style,
        )

        program_content = [program_heading]

        # Possible careers
        careers = [
            escape(str(career))
            for career in split_lines(program.career)
        ]

        if careers:
            program_content.append(
                Paragraph(
                    "<b>Possible Careers:</b> "
                    + ", ".join(careers),
                    normal_style,
                )
            )

        story.append(KeepTogether(program_content))
        story.append(Spacer(1, 5))

        # Associated universities
        universities = list(program.universities.all())

        if universities:
            story.append(
                Paragraph(
                    "<b>Associated Universities</b>",
                    normal_style,
                )
            )

            for university in universities:
                story.append(
                    KeepTogether([
                        university_card(university),
                        Spacer(1, 10),
                    ])
                )
        else:
            story.append(
                Paragraph(
                    "No associated universities are currently listed.",
                    small_style,
                )
            )

        story.append(Spacer(1, 8))

    story.append(Spacer(1, 12))

    story.append(
        Paragraph("Disclaimer", section_style)
    )

    disclaimer = (
        "University information is gathered from publicly available "
        "university websites and official pages and may change without "
        "prior notice. SEEK-APP's recommendations are intended only "
        "to guide students in making informed college decisions and "
        "do not guarantee admission to any university or program."
    )

    story.append(
        Paragraph(
            escape(disclaimer),
            small_style,
        )
    )

    def draw_header_footer(canvas, doc):
        canvas.saveState()

        page_width, page_height = letter

        # Header logo
        if os.path.exists(logo_path):
            canvas.drawImage(
                logo_path,
                40,
                page_height - 53,
                width=34,
                height=34,
                preserveAspectRatio=True,
                mask="auto",
            )

        # Header brand
        canvas.setFont("Helvetica-Bold", 10)
        canvas.setFillColor(GREEN)

        canvas.drawString(
            82,
            page_height - 34,
            "COLLEGE SEEK-APP",
        )

        canvas.setFont("Helvetica", 7)
        canvas.setFillColor(MUTED)

        canvas.drawString(
            82,
            page_height - 45,
            "Find the right program and university for you in Laguna.",
        )

        # Header divider
        canvas.setStrokeColor(GREEN)
        canvas.setLineWidth(1)

        canvas.line(
            40,
            page_height - 62,
            page_width - 40,
            page_height - 62,
        )

        # Footer divider
        canvas.setStrokeColor(BORDER)
        canvas.setLineWidth(0.6)

        canvas.line(
            40,
            43,
            page_width - 40,
            43,
        )

        # Footer text
        canvas.setFont("Helvetica", 7)
        canvas.setFillColor(MUTED)

        canvas.drawString(
            40,
            29,
            "COLLEGE SEEK-APP | Program and University Recommendation System",
        )

        # Page number
        canvas.drawRightString(
            page_width - 40,
            29,
            f"Page {doc.page}",
        )

        canvas.restoreState()

    document.build(
        story,
        onFirstPage=draw_header_footer,
        onLaterPages=draw_header_footer,
    )

    pdf = buffer.getvalue()
    buffer.close()

    return pdf


def send_result_email(to_email, result_id, pdf_bytes):
    payload = {
        "sender": {
            "name": "College Seek-App",
            "email": settings.BREVO_SENDER_EMAIL,
        },
        "to": [{"email": to_email}],
        "subject": "Your College Seek-App Assessment Results",
        "textContent": (
            "Hello!\n\n"
            "Thank you for using College Seek-App.\n"
            "Attached is a PDF copy of your assessment results.\n\n"
            f"Result ID: {result_id}\n\n"
            f"Link: https://college-seek-app.onrender.com/results/{result_id}\n\n"
            "Best regards,\n"
            "College Seek-App"
        ),
        "attachment": [{
            "name": f"College_Seek_Results_{result_id}.pdf",
            "content": base64.b64encode(pdf_bytes).decode("ascii"),
        }],
    }

    response = requests.post(
        "https://api.brevo.com/v3/smtp/email",
        json=payload,
        headers={
            "api-key": settings.BREVO_API_KEY,
            "accept": "application/json",
            "content-type": "application/json",
        },
        timeout=30,
    )

    print("BREVO STATUS:", response.status_code, flush=True)
    print("BREVO RESPONSE:", response.text, flush=True)

    response.raise_for_status()

    return response.json() if response.content else {}


class EmailThrottle(AnonRateThrottle):
    rate = "5/hour"


COMMON_DOMAINS = [
    "gmail.com",
    "yahoo.com",
    "yahoo.com.ph",
    "outlook.com",
    "hotmail.com",
    "hotmail.co.uk",
    "icloud.com",
    "live.com",
    "proton.me",
    "protonmail.com",
]

def _domain_accepts_mail(domain):
    try:
        answers = dns.resolver.resolve(domain, "MX", lifetime=5)

        return any(
            str(record.exchange).rstrip(".")
            for record in answers
        )

    except dns.resolver.NXDOMAIN:
        return False

    except dns.resolver.NoAnswer:
        try:
            dns.resolver.resolve(domain, "A", lifetime=5)
            return True
        except (dns.resolver.NXDOMAIN, dns.resolver.NoAnswer):
            return False
        except dns.exception.DNSException:
            return None

    except dns.exception.DNSException:
        return None

def check_email_address(email):
    email = (email or "").strip()
    local, _, domain = email.rpartition("@")
    domain = domain.lower().rstrip(".")

    if not local or not domain:
        return False, "Please enter a complete email address (e.g., name@example.com).", ""

    if "." not in domain:
        return False, "Please check your email domain. It appears incomplete.", ""

    if domain not in COMMON_DOMAINS:
        close = difflib.get_close_matches(
            domain, COMMON_DOMAINS, n=1, cutoff=0.8
        )

        if close:
            suggestion = f"{local}@{close[0]}"
            return (
                False,
                f"Did you mean {suggestion}?",
                suggestion,
            )

    domain_status = _domain_accepts_mail(domain)

    if domain_status is False:
        return (
            False,
            "We couldn't find an email service for this domain. "
            "Please check the spelling after the @.",
            "",
        )

    if domain_status is None:
        return (
            False,
            "We couldn't verify your email domain right now. "
            "Please try again.",
            "",
        )

    return True, "", ""

@api_view(["POST"])
@throttle_classes([EmailThrottle])
def email_result(request, result_id):

    if not getattr(settings, "BREVO_API_KEY", None):
        return Response(
            {"error": "BREVO_API_KEY is not configured."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    if not getattr(settings, "BREVO_SENDER_EMAIL", None):
        return Response(
            {"error": "BREVO_SENDER_EMAIL is not configured."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )
    
    to_email = request.data.get("email", "")

    if not isinstance(to_email, str) or not to_email.strip():
        return Response(
            {"error": "Please enter your email address."},
            status=400,
        )

    to_email = to_email.strip()

    try:
        EmailValidator()(to_email)

    except ValidationError:
        return Response(
            {
                "error": "Please enter a valid email address "
                        "(e.g., name@example.com)."
            },
            status=400,
        )

    local_part, domain = to_email.rsplit("@", 1)

    username_pattern = r"^[A-Za-z0-9]+(?:[._+-][A-Za-z0-9]+)*$"

    if not re.fullmatch(username_pattern, local_part):
        return Response(
            {
                "error": (
                    "Please enter valid Email Address."
                )
            },
            status=status.HTTP_400_BAD_REQUEST,
        )
            
    is_valid, message, suggestion = check_email_address(to_email)

    if not is_valid:
        return Response(
            {
                "error": message,
                "suggestion": suggestion,
            },
            status=400,
        )
    
    try:
        normalized_id = _normalize_result_id(result_id)

        submission = get_object_or_404(
            Submission,
            result_id__iexact=normalized_id,
        )

        # Generate PDF
        pdf_bytes = generate_result_pdf(submission)

        # Send through Brevo
        send_result_email(
            to_email=to_email,
            result_id=submission.result_id,
            pdf_bytes=pdf_bytes,
        )

        return Response(
            {"message": "Your results have been sent successfully."},
            status=status.HTTP_200_OK,
        )

    except requests.exceptions.HTTPError as error:
        response = error.response

        print("BREVO HTTP ERROR:", str(error), flush=True)

        if response is not None:
            print("BREVO STATUS:", response.status_code, flush=True)
            print("BREVO RESPONSE:", response.text, flush=True)

            return Response(
                {
                    "error": "Unable to send your results.",
                    "details": response.text,
                },
                status=status.HTTP_502_BAD_GATEWAY,
            )

        return Response(
            {"error": "Brevo returned an HTTP error."},
            status=status.HTTP_502_BAD_GATEWAY,
        )

    except requests.exceptions.Timeout:
        print("BREVO TIMEOUT: Request timed out.", flush=True)

        return Response(
            {"error": "Brevo took too long to respond. Please try again."},
            status=status.HTTP_504_GATEWAY_TIMEOUT,
        )

    except requests.exceptions.RequestException:
        print("BREVO CONNECTION ERROR:", traceback.format_exc(), flush=True)

        return Response(
            {"error": "Could not connect to Brevo."},
            status=status.HTTP_502_BAD_GATEWAY,
        )

    except Exception:
        print("EMAIL RESULT ERROR:", traceback.format_exc(), flush=True)

        return Response(
            {"error": "An unexpected error occurred while sending your results."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

User = get_user_model()


class StudentAuthThrottle(AnonRateThrottle):
    scope = "student_auth"
    rate = "10/min"


def user_payload(user):
    profile = getattr(user, "student_profile", None)
    return {
        "id": user.id,
        "first_name": user.first_name,
        "full_name": user.first_name,
        "email": user.email,
        "gender": profile.gender if profile else "",
        "age": profile.age if profile else None,
        "status": (
            getattr(profile, "status", None) or StudentProfile.Status.STUDENT
        ),
        "lifecycle_school_year": getattr(profile, "lifecycle_school_year", "") or "",
        "enrolled_program_id": profile.enrolled_program_id if profile else None,
       "enrolled_program_id": profile.enrolled_program_id if profile else None,
        "enrolled_program_name": (
            profile.enrolled_program.name
            if profile and profile.enrolled_program
            else ""
        ),
        "enrolled_program_other": getattr(profile, "enrolled_program_other", "") or "",
    }
class SignupSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    email = serializers.EmailField(max_length=150)
    password = serializers.CharField(write_only=True)
    gender = serializers.ChoiceField(choices=StudentProfile.Gender.choices)
    age = serializers.IntegerField(min_value=13, max_value=100)

    def validate_full_name(self, value):
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError("Please enter your full name.")
        return cleaned

    def validate_email(self, value):
        cleaned = value.strip().lower()
        if (
            User.objects.filter(email__iexact=cleaned).exists()
            or User.objects.filter(username__iexact=cleaned).exists()
        ):
            raise serializers.ValidationError(
                "An account with this email already exists."
            )
        return cleaned

    def validate_password(self, value):
        try:
            validate_password(value)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(list(exc.messages))
        return value

class LoginSerializer(serializers.Serializer):
    email = serializers.CharField()
    password = serializers.CharField()


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
@throttle_classes([StudentAuthThrottle])
def signup(request):
    serializer = SignupSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data

    with transaction.atomic():
        user = User.objects.create_user(
            username=data["email"],
            email=data["email"],
            password=data["password"],
            first_name=data["full_name"][:150],
        )
        StudentProfile.objects.create(
            user=user,
            gender=data["gender"],
            age=data["age"],
        )

    token, _ = Token.objects.get_or_create(user=user)
    return Response(
        {"token": token.key, "user": user_payload(user)},
        status=status.HTTP_201_CREATED,
    )


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
@throttle_classes([StudentAuthThrottle])
def login_view(request):
    serializer = LoginSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    email = serializer.validated_data["email"].strip().lower()
    password = serializer.validated_data["password"]

    user_obj = User.objects.filter(email__iexact=email).first()
    username = user_obj.username if user_obj else email
    user = authenticate(request, username=username, password=password)

    if user is None or user.is_staff or user.is_superuser:
        return Response(
            {"error": "Incorrect email or password."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    token, _ = Token.objects.get_or_create(user=user)
    return Response({"token": token.key, "user": user_payload(user)})


@api_view(["GET"])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def me(request):
    return Response(user_payload(request.user))


@api_view(["POST"])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def logout_view(request):
    if request.auth:
        request.auth.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(["GET"])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def my_results(request):
    submissions = (
        Submission.objects.filter(user=request.user)
        .select_related("strand")
        .prefetch_related("recommendations__program", "riasec_scores")
        .order_by("-created_at", "-id")
    )

    payload = []
    for s in submissions:
        scores = list(s.riasec_scores.all())
        top_score = max(scores, key=lambda sc: sc.percentage, default=None)
        recs = [
            r.program.name
            for r in sorted(s.recommendations.all(), key=lambda r: r.rank)[:3]
            if r.program and r.program.is_active
        ]
        payload.append({
            "result_id": s.result_id,
            "strand": s.strand.name if s.strand else None,
            "created_at": s.created_at.isoformat() if s.created_at else None,
            "top_trait": top_score.category if top_score else None,
            "top_programs": recs,
        })

    return Response(payload)

@api_view(["GET"])
@permission_classes([AllowAny])
def active_programs_list(request):
    programs = Program.objects.filter(is_active=True).order_by("name").values("id", "name")
    return Response(list(programs))


@api_view(["GET", "POST"])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def my_enrolled_program(request):
    profile, _ = StudentProfile.objects.get_or_create(user=request.user)

    if request.method == "GET":
        return Response({
            "status": profile.status,
            "lifecycle_school_year": profile.lifecycle_school_year,
            "enrolled_program_id": profile.enrolled_program_id,
            "enrolled_program_name": (
                profile.enrolled_program.name
                if profile.enrolled_program
                else None
            ),
            "enrolled_program_other": profile.enrolled_program_other or "",
        })

    if profile.status != StudentProfile.Status.ALUMNI:
        return Response(
            {"detail": "Only graduated alumni accounts can record an enrolled college program."},
            status=status.HTTP_403_FORBIDDEN,
        )

    other_name = str(request.data.get("enrolled_program_other", "")).strip()
    program_id = request.data.get("enrolled_program_id")

    if other_name:
        profile.enrolled_program = None
        profile.enrolled_program_other = other_name[:150]
        profile.enrolled_at = timezone.now()
        profile.save(update_fields=["enrolled_program", "enrolled_program_other", "enrolled_at"])
        return Response({
            "status": profile.status,
            "enrolled_program_id": None,
            "enrolled_program_name": None,
            "enrolled_program_other": profile.enrolled_program_other,
        })

    if not program_id:
        return Response(
            {"detail": "Select a program or specify another program."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    program = get_object_or_404(Program, pk=program_id, is_active=True)
    profile.enrolled_program = program
    profile.enrolled_program_other = ""
    profile.enrolled_at = timezone.now()
    profile.save(update_fields=["enrolled_program", "enrolled_program_other", "enrolled_at"])

    return Response({
        "status": profile.status,
        "enrolled_program_id": program.id,
        "enrolled_program_name": program.name,
        "enrolled_program_other": "",
    })

def send_brevo_text_email(to_email, subject, text):
    response = requests.post(
        "https://api.brevo.com/v3/smtp/email",
        json={
            "sender": {
                "name": "College Seek-App",
                "email": settings.BREVO_SENDER_EMAIL,
            },
            "to": [{"email": to_email}],
            "subject": subject,
            "textContent": text,
        },
        headers={
            "api-key": settings.BREVO_API_KEY,
            "accept": "application/json",
            "content-type": "application/json",
        },
        timeout=30,
    )
    print("BREVO RESET STATUS:", response.status_code, flush=True)
    response.raise_for_status()


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
@throttle_classes([StudentAuthThrottle])
def password_reset_request(request):
    email = (request.data.get("email") or "").strip().lower()
    if not email:
        return Response(
            {"error": "Please enter a valid email address."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = User.objects.filter(
        email__iexact=email, is_staff=False, is_superuser=False
    ).first()

    if not user:
        return Response(
            {"error": "No account exists with this email address."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = default_token_generator.make_token(user)
    frontend_url = getattr(
        settings, "FRONTEND_URL", "http://localhost:5173"
    ).rstrip("/")
    reset_link = f"{frontend_url}/auth/reset-password/{uid}/{token}"

    try:
        send_brevo_text_email(
            user.email,
            "Reset your SEEK-APP password",
            f"Hi {user.first_name or 'Student'},\n\n"
            f"Click the link below to reset your password:\n{reset_link}\n\n"
            "If you didn't request this, you can safely ignore this email.",
        )
    except Exception:
        print("RESET EMAIL ERROR:", traceback.format_exc(), flush=True)
        return Response(
            {"error": "We couldn't send the email right now. Please try again."},
            status=status.HTTP_502_BAD_GATEWAY,
        )

    return Response({
        "message": "Password reset instructions have been sent to your email."
    })

@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
@throttle_classes([StudentAuthThrottle])
def password_reset_confirm(request):
    uidb64 = request.data.get("uid") or ""
    token = request.data.get("token") or ""
    new_password = request.data.get("new_password") or ""

    try:
        uid = force_str(urlsafe_base64_decode(uidb64))
        user = User.objects.get(pk=uid, is_staff=False, is_superuser=False)
    except (TypeError, ValueError, OverflowError, User.DoesNotExist):
        return Response(
            {"error": "Invalid or expired reset link."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not default_token_generator.check_token(user, token):
        return Response(
            {"error": "Invalid or expired reset link."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        validate_password(new_password, user)
    except DjangoValidationError as exc:
        return Response(
            {"error": " ".join(exc.messages)},
            status=status.HTTP_400_BAD_REQUEST,
        )


    has_upper = any(c.isupper() for c in new_password)
    has_lower = any(c.islower() for c in new_password)
    has_digit = any(c.isdigit() for c in new_password)
    has_symbol = any(not c.isalnum() for c in new_password)
    if sum([has_upper, has_lower, has_digit, has_symbol]) < 3:
        return Response(
            {"error": "Password is too weak. Include uppercase, lowercase, numbers, or symbols."},
            status=400,
        )
    
    user.set_password(new_password)
    user.save()

    # Log out every device that was using the old password.
    Token.objects.filter(user=user).delete()

    return Response({"message": "Password updated successfully. You can now log in."})


@api_view(["GET", "PATCH"])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def my_enrolled_program(request):
    profile, _ = StudentProfile.objects.get_or_create(user=request.user)

    if request.method == "GET":
        return Response({
            "status": profile.status,
            "school_year": profile.lifecycle_school_year,
            "graduated_at": profile.graduated_at,
            "enrolled_program": profile.enrolled_program_id,
            "enrolled_program_name": (
                profile.enrolled_program.name if profile.enrolled_program else ""
            ),
            "enrolled_program_other": profile.enrolled_program_other,
            "enrolled_at": profile.enrolled_at,
        })

    program_id = request.data.get("enrolled_program")
    other_program = (request.data.get("enrolled_program_other") or "").strip()

    if program_id in (None, "", "other"):
        profile.enrolled_program = None
    else:
        try:
            profile.enrolled_program = Program.objects.get(pk=int(program_id))
        except (Program.DoesNotExist, TypeError, ValueError):
            return Response(
                {"error": "Selected program was not found."},
                status=status.HTTP_400_BAD_REQUEST,
            )

    profile.enrolled_program_other = other_program
    if profile.enrolled_program or profile.enrolled_program_other:
        profile.enrolled_at = timezone.now()

    profile.save(update_fields=[
        "enrolled_program",
        "enrolled_program_other",
        "enrolled_at",
    ])

    return Response({
        "message": "Profile updated successfully.",
        "enrolled_program": profile.enrolled_program_id,
        "enrolled_program_other": profile.enrolled_program_other,
        "enrolled_at": profile.enrolled_at,
    })

from django.http import HttpResponse


@api_view(["GET"])
def result_pdf(request, result_id):
    normalized_id = _normalize_result_id(result_id)
    submission = get_object_or_404(Submission, result_id__iexact=normalized_id)
    pdf_bytes = generate_result_pdf(submission)
    response = HttpResponse(pdf_bytes, content_type="application/pdf")
    response["Content-Disposition"] = 'attachment; filename="College_Seek_Results.pdf"'
    return response
