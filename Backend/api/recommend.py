import math
from .models import Program

LETTERS = ["R", "I", "A", "S", "E", "C"]


def _cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return dot / (na * nb) if na and nb else 0


def rank_programs(scores, limit=5):
    student = [scores.get(l, 0) for l in LETTERS]
    ranked = []
    for program in Program.objects.all():
        profile = [getattr(program, f"{l.lower()}_fit") for l in LETTERS]
        ranked.append((_cosine(student, profile), program))
    ranked.sort(key=lambda item: (-item[0], item[1].name))
    return [program for _, program in ranked[:limit]]