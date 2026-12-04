import os
import tempfile
import time
import traceback
import base64
import requests
from django.conf import settings
from io import BytesIO
from xml.sax.saxutils import escape
from django.shortcuts import render, get_object_or_404
from django.http import JsonResponse
from django.db import transaction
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
)
from .recommend import rank_programs, compute_grade_averages
from .ocr_service import (
    extract_document,
    extract_subject_rows,
    match_subjects,
)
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
import re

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
    "below-75": 70.0,
    "Below 75": 70.0,
    "below 75": 70.0,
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
def submit_assessment(request):
    raw_data = request.data.copy() if hasattr(request.data, "copy") else dict(request.data)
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

def result_detail(request, result_id):
    normalized_id = _normalize_result_id(result_id)
    submission = get_object_or_404(Submission, result_id__iexact=normalized_id)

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
            if not item["matched"]:
                continue
            if item["subject_id"] in seen:
                continue
            seen.add(item["subject_id"])
            item["grade_band"] = categorize_grade(item["grade"]).value
            item["grade_level"] = level_by_id.get(item["subject_id"])
            subjects.append(item)

        return Response({
            "message": "Document scanned successfully.",
            "subjects": subjects,
            "unmatched_count": 0,
        })

    except Exception as error:
        print("OCR processing error:", traceback.format_exc(), flush=True)
        return Response(
            {"error": f"Unable to process this document: {error}"},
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

def send_result_email(to_email, result_id, pdf_bytes):
    payload = {
        "sender": {"name": "College Seek-App", "email": settings.BREVO_SENDER_EMAIL},
        "to": [{"email": to_email}],
        "subject": "Your College Seek-App Assessment Results",
        "textContent": (
            "Hello!\n\n"
            "Thank you for using College Seek-App.\n"
            "Attached is a PDF copy of your assessment results.\n\n"
            f"Result ID: {result_id}\n\n"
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
        headers={"api-key": settings.BREVO_API_KEY, "accept": "application/json"},
        timeout=15,
    )
    if not response.ok:
        print("Brevo error:", response.status_code, response.text, flush=True)
    response.raise_for_status()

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


@api_view(["POST"])
@throttle_classes([EmailThrottle])
def email_result(request, result_id):

    # Check Brevo configuration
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

    # Validate recipient email
    to_email = request.data.get("email", "").strip()

    try:
        validate_email(to_email)
    except ValidationError:
        return Response(
            {"error": "Please provide a valid email address."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        # Find the assessment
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
        print("BREVO HTTP ERROR:", str(error), flush=True)

        return Response(
            {"error": "Unable to send your results. Please try again later."},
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