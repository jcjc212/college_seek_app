import re
import time
from html.parser import HTMLParser
from functools import lru_cache
from paddleocr import PPStructureV3
from difflib import SequenceMatcher
from PIL import Image, ImageOps
import threading

MAX_SIDE = 1600

def shrink_image(path):
    if not path.lower().endswith((".jpg", ".jpeg", ".png")):
        return

    with Image.open(path) as img:
        img = ImageOps.exif_transpose(img)

        if max(img.size) <= MAX_SIDE:
            return

        img.thumbnail(
            (MAX_SIDE, MAX_SIDE),
            Image.Resampling.LANCZOS
        )

        img.save(path)


_ocr_lock = threading.Lock()

@lru_cache(maxsize=1)
@lru_cache(maxsize=1)
def get_ocr_pipeline():
    print("Initializing PaddleOCR pipeline...", flush=True)

    pipeline = PPStructureV3(
        lang="en",
        device="cpu",
        enable_mkldnn=False,
        cpu_threads=2,
        use_doc_orientation_classify=False,
        use_doc_unwarping=False,
        use_textline_orientation=False,
        use_seal_recognition=False,
        use_formula_recognition=False,
        use_chart_recognition=False,
    )

    print("PaddleOCR pipeline initialized.", flush=True)
    return pipeline


def extract_document(file_path):
    start = time.perf_counter()

    preprocess_start = time.perf_counter()
    shrink_image(file_path)
    preprocess_time = time.perf_counter() - preprocess_start

    pipeline_start = time.perf_counter()
    pipeline = get_ocr_pipeline()
    pipeline_time = time.perf_counter() - pipeline_start

    with _ocr_lock:
        ocr_start = time.perf_counter()
        results = list(pipeline.predict(input=file_path))
        ocr_time = time.perf_counter() - ocr_start

        extracted_pages = []
        for result in results:
            markdown = getattr(result, "markdown", None) or {}
            if isinstance(markdown, dict):
                text = markdown.get("markdown_texts", "")
            else:
                text = str(markdown)
            extracted_pages.append({"text": text})

    total_time = time.perf_counter() - start
    print(
        f"OCR timings -> prep: {preprocess_time:.2f}s | init: {pipeline_time:.2f}s | "
        f"predict: {ocr_time:.2f}s | total: {total_time:.2f}s",
        flush=True,
    )

    return extracted_pages
    start = time.perf_counter()

    preprocess_start = time.perf_counter()
    shrink_image(file_path)

    preprocess_time = time.perf_counter() - preprocess_start

    pipeline_start = time.perf_counter()
    pipeline = get_ocr_pipeline()

    pipeline_time = time.perf_counter() - pipeline_start

    with _ocr_lock:
        ocr_start = time.perf_counter()

        results = pipeline.predict(input=file_path)

        ocr_time = time.perf_counter() - ocr_start

        extracted_pages = []

        for result in results:
            markdown = result.markdown or {}

            extracted_pages.append({
                "text": markdown.get("markdown_texts", ""),
            })

    total_time = time.perf_counter() - start

    print("\n========== OCR PERFORMANCE ==========")
    print(f"Preprocessing: {preprocess_time:.2f}s")
    print(f"Pipeline initialization/cache: {pipeline_time:.2f}s")
    print(f"OCR prediction: {ocr_time:.2f}s")
    print(f"Total processing: {total_time:.2f}s")
    print("=====================================\n")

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

SECTION_HEADERS = {"CORE SUBJECTS", "APPLIED SUBJECTS", "SPECIALIZED SUBJECTS"}


def extract_subject_rows(pages):
    extracted_subjects = []

    for page in pages:
        parser = ReportCardTableParser()
        parser.feed(page.get("text", ""))

        for row in parser.rows:
            if len(row) < 2:
                continue

            subject_name = row[0].strip()

            if not subject_name:
                continue
            if subject_name.upper() in SECTION_HEADERS:
                continue
            if "average" in subject_name.lower():
                continue  # "General Average for the Semester"

            grade_values = []

            for cell in row[1:]:
                match = re.fullmatch(r"\s*(\d{1,3}(?:\.\d+)?)\s*", cell)

                if match:
                    grade = float(match.group(1))

                    if 60 <= grade <= 100:
                        grade_values.append(grade)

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
