import math
import sys
from pathlib import Path
import joblib

import re
from .models import Program, GradeBand, Subject

LETTERS = ["R", "I", "A", "S", "E", "C"]

GRADE_BAND_MIDPOINTS = {
    GradeBand.OUTSTANDING: 95.0,
    GradeBand.VERY_SATISFACTORY: 87.0,
    GradeBand.SATISFACTORY: 82.0,
    GradeBand.FAIRLY_SATISFACTORY: 77.0,
    GradeBand.BELOW_75: 70.0,
}

_STRING_TO_BAND = {
    "90-100": GradeBand.OUTSTANDING,
    "90 – 100": GradeBand.OUTSTANDING,
    "90–100": GradeBand.OUTSTANDING,
    "85-89": GradeBand.VERY_SATISFACTORY,
    "85 – 89": GradeBand.VERY_SATISFACTORY,
    "85–89": GradeBand.VERY_SATISFACTORY,
    "80-84": GradeBand.SATISFACTORY,
    "80 – 84": GradeBand.SATISFACTORY,
    "80–84": GradeBand.SATISFACTORY,
    "75-79": GradeBand.FAIRLY_SATISFACTORY,
    "75 – 79": GradeBand.FAIRLY_SATISFACTORY,
    "75–79": GradeBand.FAIRLY_SATISFACTORY,
    "below-75": GradeBand.BELOW_75,
    "Below 75": GradeBand.BELOW_75,
    "below 75": GradeBand.BELOW_75,
}


def _resolve_grade_band(raw_value):
    if raw_value is None:
        return None
    if raw_value in GRADE_BAND_MIDPOINTS:
        return raw_value
    key = str(raw_value).strip()
    if key in _STRING_TO_BAND:
        return _STRING_TO_BAND[key]
    try:
        score = float(key)
    except ValueError:
        return None
    if score >= 90:
        return GradeBand.OUTSTANDING
    if score >= 85:
        return GradeBand.VERY_SATISFACTORY
    if score >= 80:
        return GradeBand.SATISFACTORY
    if score >= 75:
        return GradeBand.FAIRLY_SATISFACTORY
    return GradeBand.BELOW_75


def compute_grade_averages(grade_entries):
    """Map entered grade bands to midpoints and compute (core_avg, applied_avg, specialized_avg)."""
    buckets = {"core": [], "applied": [], "specialized": []}
    subject_cache = {}

    for entry in grade_entries or []:
        if isinstance(entry, dict):
            subj = entry.get("subject")
            raw_band = entry.get("grade_band", entry.get("grade"))
        else:
            subj = getattr(entry, "subject", None)
            raw_band = getattr(entry, "grade", getattr(entry, "grade_band", None))

        band = _resolve_grade_band(raw_band)
        if band is None or subj is None:
            continue

        if isinstance(subj, Subject):
            cat = (subj.category or "").lower()
        else:
            try:
                subj_id = int(subj)
            except (TypeError, ValueError):
                continue
            if subj_id not in subject_cache:
                subject_cache[subj_id] = Subject.objects.filter(pk=subj_id).values_list("category", flat=True).first()
            cat = (subject_cache[subj_id] or "").lower()

        midpoint = GRADE_BAND_MIDPOINTS[band]
        if cat in buckets:
            buckets[cat].append(midpoint)

    entered_midpoints = [m for vals in buckets.values() for m in vals]
    if not entered_midpoints:
        return (85.0, 85.0, 85.0)

    overall_avg = sum(entered_midpoints) / len(entered_midpoints)
    return tuple(
        round(sum(buckets[k]) / len(buckets[k]), 2) if buckets[k] else round(overall_avg, 2)
        for k in ("core", "applied", "specialized")
    )

BASE_DIR = Path(__file__).resolve().parent.parent.parent
ML_DIR = BASE_DIR / "ML"
MODEL_PATH = ML_DIR / "college_seek_model.joblib"

_CACHED_MODEL = None
_MODEL_LOADED = False


def _load_ml_model():
    global _CACHED_MODEL, _MODEL_LOADED
    if _MODEL_LOADED:
        return _CACHED_MODEL
    _MODEL_LOADED = True
    if not MODEL_PATH.exists():
        print(f"ML_MODEL_MISSING: {MODEL_PATH}", flush=True)
        return None
    if str(ML_DIR) not in sys.path:
        sys.path.insert(0, str(ML_DIR))
    try:
        import nb_model
        sys.modules.setdefault("nb_model", nb_model)
        _CACHED_MODEL = joblib.load(MODEL_PATH)
    except Exception as exc:
        print(f"ML_MODEL_LOAD_ERROR: {exc}", flush=True)
        _CACHED_MODEL = None
    return _CACHED_MODEL


def _cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return dot / (na * nb) if na and nb else 0


def _rank_by_riasec_cosine(scores, limit=5):
    student = [scores.get(l, 0) for l in LETTERS]
    ranked = []
    for program in Program.objects.all():
        profile = [getattr(program, f"{l.lower()}_fit") for l in LETTERS]
        ranked.append((_cosine(student, profile), program))
    ranked.sort(key=lambda item: (-item[0], item[1].name))
    return [program for _, program in ranked[:limit]]





MODEL_STRANDS = {"ABM", "HE", "HUMSS", "IA", "ICT", "STEM"}


def _to_model_strand(strand_name: str) -> str:
    text = (strand_name or "").strip()
    if not text:
        return ""

   
    match = re.search(r"\(([A-Za-z]+)\)\s*$", text)
    if match:
        code = match.group(1).upper()
        if code in MODEL_STRANDS:
            return code

    upper = text.upper()
    if upper in MODEL_STRANDS:
        return upper

    return text

def rank_programs(scores, strand_name="", grade_averages=None, limit=5):
    model = _load_ml_model()
    if model is not None and hasattr(model, "recommend"):
        core_avg, applied_avg, specialized_avg = grade_averages or (85.0, 85.0, 85.0)
        numeric_values = [
            core_avg,
            applied_avg,
            specialized_avg,
            *[float(scores.get(l, 0)) for l in LETTERS],
        ]
        try:
            model_strand = _to_model_strand(strand_name)
            predictions = model.recommend(numeric_values, model_strand, k=limit)
            programs_by_lower = {
                p.name.strip().lower(): p for p in Program.objects.all()
            }
            matched = []
            seen_ids = set()
            for prog_name, _prob in predictions:
                prog = programs_by_lower.get(str(prog_name).strip().lower())
                if prog and prog.id not in seen_ids:
                    seen_ids.add(prog.id)
                    matched.append(prog)
            if matched:
                for prog in _rank_by_riasec_cosine(scores, limit=limit):
                    if len(matched) >= limit:
                        break
                    if prog.id not in seen_ids:
                        seen_ids.add(prog.id)
                        matched.append(prog)
                return matched[:limit]
        except Exception as exc:
            print(f"ML_RECOMMEND_ERROR: {exc}", flush=True)

    return _rank_by_riasec_cosine(scores, limit=limit)

