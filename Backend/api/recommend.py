import math
import sys
from pathlib import Path
import joblib
from .models import Program, GradeBand
import re

LETTERS = ["R", "I", "A", "S", "E", "C"]

GRADE_BAND_MIDPOINTS = {
    GradeBand.OUTSTANDING: 95.0,
    GradeBand.VERY_SATISFACTORY: 87.0,
    GradeBand.SATISFACTORY: 82.0,
    GradeBand.FAIRLY_SATISFACTORY: 77.0,
    GradeBand.BELOW_75: 72.0,
}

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


def compute_grade_averages(grade_entries):
    """Map grade bands to midpoints and compute (core_avg, applied_avg, specialized_avg)."""
    buckets = {"core": [], "applied": [], "specialized": []}
    for entry in grade_entries or []:
        if isinstance(entry, dict):
            subject = entry.get("subject")
            grade_band = entry.get("grade_band", entry.get("grade"))
        else:
            subject = getattr(entry, "subject", None)
            grade_band = getattr(entry, "grade", None)
        if subject is None or grade_band not in GRADE_BAND_MIDPOINTS:
            continue
        cat = (getattr(subject, "category", "") or "").lower()
        if cat in buckets:
            buckets[cat].append(GRADE_BAND_MIDPOINTS[grade_band])

    overall = [val for vals in buckets.values() for val in vals]
    fallback_avg = sum(overall) / len(overall) if overall else 85.0
    return tuple(
        sum(buckets[k]) / len(buckets[k]) if buckets[k] else fallback_avg
        for k in ("core", "applied", "specialized")
    )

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