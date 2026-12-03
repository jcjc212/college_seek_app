import io
import json
import os
import re
import time
import urllib.error
import urllib.request
import uuid
from difflib import SequenceMatcher
from html.parser import HTMLParser
from PIL import Image, ImageOps

MAX_SIDE = 1600
MAX_OCR_BYTES = 950 * 1024  # Stay safely under OCR.space 1 MB free-tier limit
OCR_SPACE_URL = "https://api.ocr.space/parse/image"


def prepare_upload_bytes(file_path):
    """Resize and compress images under 1 MB so large student uploads succeed."""
    ext = os.path.splitext(file_path)[1].lower()
    if ext not in (".jpg", ".jpeg", ".png", ".webp"):
        with open(file_path, "rb") as f:
            return os.path.basename(file_path), f.read(), "application/pdf"

    with Image.open(file_path) as img:
        img = ImageOps.exif_transpose(img)
        if img.mode not in ("RGB", "L"):
            img = img.convert("RGB")

        if max(img.size) > MAX_SIDE:
            img.thumbnail((MAX_SIDE, MAX_SIDE), Image.Resampling.LANCZOS)

        for quality in (88, 78, 68, 58, 48):
            buf = io.BytesIO()
            img.save(buf, format="JPEG", quality=quality, optimize=True)
            data = buf.getvalue()
            if len(data) <= MAX_OCR_BYTES:
                return "report_card.jpg", data, "image/jpeg"

        # Final fallback if still over 950 KB: scale dimensions down further
        img.thumbnail((1100, 1100), Image.Resampling.LANCZOS)
        buf = io.BytesIO()
        img.save(buf, format="JPEG", quality=55, optimize=True)
        return "report_card.jpg", buf.getvalue(), "image/jpeg"


def _encode_multipart(fields, file_field):
    boundary = f"----WebKitFormBoundary{uuid.uuid4().hex}"
    body = bytearray()

    for key, value in fields.items():
        body.extend(f"--{boundary}\r\n".encode("utf-8"))
        body.extend(
            f'Content-Disposition: form-data; name="{key}"\r\n\r\n{value}\r\n'.encode("utf-8")
        )

    field_name, filename, file_bytes, content_type = file_field
    body.extend(f"--{boundary}\r\n".encode("utf-8"))
    body.extend(
        f'Content-Disposition: form-data; name="{field_name}"; filename="{filename}"\r\n'.encode(
            "utf-8"
        )
    )
    body.extend(f"Content-Type: {content_type}\r\n\r\n".encode("utf-8"))
    body.extend(file_bytes)
    body.extend(f"\r\n--{boundary}--\r\n".encode("utf-8"))

    return bytes(body), f"multipart/form-data; boundary={boundary}"


def extract_document(file_path):
    start = time.perf_counter()
    api_key = os.environ.get("OCR_SPACE_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("OCR_SPACE_API_KEY is not configured on the server.")

    filename, file_bytes, content_type = prepare_upload_bytes(file_path)

    payload, content_header = _encode_multipart(
        fields={
            "language": "eng",
            "isTable": "true",
            "scale": "true",
            "detectOrientation": "true",
            "OCREngine": "2",
        },
        file_field=("file", filename, file_bytes, content_type),
    )

    req = urllib.request.Request(
        OCR_SPACE_URL,
        data=payload,
        headers={
            "apikey": api_key,
            "Content-Type": content_header,
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=25) as resp:
            raw = resp.read().decode("utf-8", errors="replace")
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"OCR.space HTTP {exc.code}: {err_body}") from exc

    data = json.loads(raw)
    if data.get("IsErroredOnProcessing"):
        err_msg = data.get("ErrorMessage") or data.get("ErrorDetails") or "OCR processing failed."
        if isinstance(err_msg, list):
            err_msg = "; ".join(str(m) for m in err_msg)
        raise RuntimeError(f"OCR.space error: {err_msg}")

    parsed_results = data.get("ParsedResults") or []
    extracted_pages = [
        {"text": page.get("ParsedText", "")}
        for page in parsed_results
    ]

    total_time = time.perf_counter() - start
    print(f"OCR.space completed in {total_time:.2f}s ({len(extracted_pages)} page(s))", flush=True)
    return extracted_pages


class ReportCardTableParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.rows = []
        self.current_row = None
        self.current_cell = None

    def handle_starttag(self, tag, attrs):
        if tag == "tr":
            self.current_row = []
        elif tag in ("td", "th") and self.current_row is not None:
            self.current_cell = []

    def handle_data(self, data):
        if self.current_cell is not None:
            self.current_cell.append(data)

    def handle_endtag(self, tag):
        if tag in ("td", "th") and self.current_cell is not None:
            cell_text = " ".join("".join(self.current_cell).split())
            self.current_row.append(cell_text)
            self.current_cell = None
        elif tag == "tr" and self.current_row is not None:
            self.rows.append(self.current_row)
            self.current_row = None


IGNORED_LABELS = {
    "CORE",
    "CARE",
    "APPLIED",
    "SPECIALIZED",
    "CORE SUBJECTS",
    "APPLIED SUBJECTS",
    "SPECIALIZED SUBJECTS",
    "SUBJECTS",
    "SUBJECT",
    "QUARTER",
    "QUARTERS",
    "FINAL GRADE",
    "GENERAL AVERAGE",
    "REMARKS",
    "PASSED",
    "FAILED",
}


def _is_noise_label(text: str) -> bool:
    cleaned = re.sub(r"[^A-Za-z\s]", "", text).strip().upper()
    if not cleaned or len(cleaned) < 3:
        return True
    if cleaned in IGNORED_LABELS:
        return True
    if "AVERAGE" in cleaned or "REMARKS" in cleaned or "SEMESTER" in cleaned:
        return True
    return False

def _parse_grade_cells(cells):
    grade_values = []
    for cell in cells:
        match = re.fullmatch(r"\s*(\d{1,3}(?:\.\d+)?)\s*", str(cell))
        if match:
            grade = float(match.group(1))
            if 60 <= grade <= 100:
                grade_values.append(grade)
    return grade_values

def extract_subject_rows(pages):
    extracted_subjects = []

    for idx_page, page in enumerate(pages):
        raw_text = page.get("text", "")
        print(f"--- OCR Page {idx_page + 1} Raw Text ---\n{raw_text}\n--- End Page ---", flush=True)

        if "<tr" in raw_text.lower():
            parser = ReportCardTableParser()
            parser.feed(raw_text)
            for row in parser.rows:
                if len(row) < 2:
                    continue
                subject_name = row[0].strip()
                if _is_noise_label(subject_name):
                    continue
                grade_values = _parse_grade_cells(row[1:])
                if grade_values:
                    extracted_subjects.append({
                        "name": subject_name,
                        "final_grade": grade_values[-1],
                    })
            continue

        for line in raw_text.splitlines():
            clean_line = " ".join(line.strip().split())
            if not clean_line:
                continue

            if "\t" in line:
                parts = [p.strip() for p in line.split("\t") if p.strip()]
                if len(parts) < 2:
                    continue
                subject_name = parts[0]
                grade_values = _parse_grade_cells(parts[1:])
            else:
                tokens = clean_line.split()
                grade_values = []
                cutoff = len(tokens)

                for i in range(len(tokens) - 1, -1, -1):
                    tok = tokens[i].strip("|:,;()[]")
                    if re.fullmatch(r"\d{2,3}(?:\.\d+)?", tok):
                        val = float(tok)
                        if 60 <= val <= 100:
                            grade_values.insert(0, val)
                            cutoff = i
                        else:
                            break
                    elif tok.upper() in ("PASSED", "FAILED", "REMARKS", "INC", "DRP"):
                        cutoff = i
                    else:
                        break

                subject_name = " ".join(tokens[:cutoff]).strip(" -:|/\\")

            # Must have a real subject name and at least one valid grade on the line
            if not grade_values or _is_noise_label(subject_name):
                continue

            extracted_subjects.append({
                "name": subject_name,
                "final_grade": grade_values[-1],
            })

    return extracted_subjects
    extracted_subjects = []

    for page in pages:
        raw_text = page.get("text", "")

        # 1. HTML table parsing (if HTML tags are present)
        if "<tr" in raw_text.lower():
            parser = ReportCardTableParser()
            parser.feed(raw_text)
            for row in parser.rows:
                if len(row) < 2:
                    continue
                subject_name = row[0].strip()
                if not subject_name or subject_name.upper() in SECTION_HEADERS or "average" in subject_name.lower():
                    continue
                grade_values = _parse_grade_cells(row[1:])
                if grade_values:
                    extracted_subjects.append({
                        "name": subject_name,
                        "final_grade": grade_values[-1],
                    })
            continue

        # 2. Line-by-line parsing from OCR.space (isTable=true returns tab/space-separated rows)
        for line in raw_text.splitlines():
            clean_line = line.strip()
            if not clean_line:
                continue

            # Split on tabs first if present, otherwise isolate trailing numeric tokens
            if "\t" in clean_line:
                parts = [p.strip() for p in clean_line.split("\t") if p.strip()]
                if len(parts) < 2:
                    continue
                subject_name = parts[0]
                grade_values = _parse_grade_cells(parts[1:])
            else:
                tokens = clean_line.split()
                grade_values = []
                cutoff = len(tokens)
                for idx in range(len(tokens) - 1, 0, -1):
                    tok = tokens[idx].strip("|:,;")
                    if re.fullmatch(r"\d{1,3}(?:\.\d+)?", tok):
                        val = float(tok)
                        if 60 <= val <= 100:
                            grade_values.insert(0, val)
                            cutoff = idx
                        elif val in (1, 2, 3, 4):
                            # Quarter numbers / remarks columns
                            cutoff = idx
                        else:
                            break
                    elif tok.upper() in ("PASSED", "FAILED", "REMARKS"):
                        cutoff = idx
                    else:
                        break
                subject_name = " ".join(tokens[:cutoff]).strip(" -:|")

            if not subject_name or subject_name.upper() in SECTION_HEADERS or "average" in subject_name.lower():
                continue
            if not grade_values:
                continue

            extracted_subjects.append({
                "name": subject_name,
                "final_grade": grade_values[-1],
            })

    return extracted_subjects

def normalize_subject_name(name):
    name = name.lower()
    name = name.replace("&", "and")
    name = name.replace("physical education and health", "physical education")
    name = re.sub(r"\bgeneral\b", "", name)
    name = re.sub(r"[^a-z0-9\s]", "", name)
    name = re.sub(r"[^a-z0-9]", "", name)
    name = re.sub(r"\s+", " ", name)

    return name.strip()



def match_subjects(extracted_subjects, database_subjects):
    matched_results = []

    normalized_database = [
        {
            "subject": subject,
            "normalized_name": normalize_subject_name(subject.name),
        }
        for subject in database_subjects
    ]

    for extracted in extracted_subjects:
        extracted_name = normalize_subject_name(extracted["name"])

        print(
            f"\nMatching OCR subject: {extracted['name']}"
            f" -> {extracted_name}"
        )

        # 1. Try exact matching first
        exact_match = next(
            (
                item for item in normalized_database
                if item["normalized_name"] == extracted_name
            ),
            None,
        )

        if exact_match:
            matched_results.append({
                "subject_id": exact_match["subject"].id,
                "subject_name": exact_match["subject"].name,
                "extracted_name": extracted["name"],
                "grade": extracted["final_grade"],
                "matched": True,
            })
            print(f"Exact match: {exact_match['subject'].name}")
            continue

        # 2. Build fuzzy matching candidates
        candidates = []

        for item in normalized_database:
            score = SequenceMatcher(
                None,
                extracted_name,
                item["normalized_name"],
            ).ratio()

            candidates.append((score, item["subject"]))

        # 3. Sort candidates by similarity
        candidates.sort(key=lambda item: item[0], reverse=True)

        # 4. Print top candidates for debugging
        print("Top matching candidates:")

        for score, subject in candidates[:3]:
            print(f"  {subject.name} | Score: {score:.3f}")

        best_match = candidates[0] if candidates else None
        second_match = candidates[1] if len(candidates) > 1 else None

        # 5. Accept sufficiently reliable matches
        if (
            best_match
            and best_match[0] >= 0.88
            and (
                second_match is None
                or best_match[0] - second_match[0] >= 0.08
            )
        ):
            matched_results.append({
                "subject_id": best_match[1].id,
                "subject_name": best_match[1].name,
                "extracted_name": extracted["name"],
                "grade": extracted["final_grade"],
                "matched": True,
            })

        else:
            matched_results.append({
                "subject_id": None,
                "subject_name": None,
                "extracted_name": extracted["name"],
                "grade": extracted["final_grade"],
                "matched": False,
            })

    return matched_results

