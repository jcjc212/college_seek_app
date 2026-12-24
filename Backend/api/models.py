from django.db import models
from django.contrib.auth.models import AbstractUser
import string, secrets
from django.conf import settings

def generate_result_id():
    alphabet = string.ascii_uppercase + string.digits
    random_str = ''.join(secrets.choice(alphabet) for _ in range(8))
    return f"RS-{random_str}"

class StudentProfile(models.Model):
    class Gender(models.TextChoices):
        MALE = "male", "Male"
        FEMALE = "female", "Female"
        PREFER_NOT_TO_SAY = "prefer_not_to_say", "Prefer not to say"

    class Status(models.TextChoices):
        STUDENT = "student", "Student"
        ALUMNI = "alumni", "Alumni"
        ARCHIVED = "archived", "Archived"

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="student_profile",
    )
    gender = models.CharField(max_length=20, choices=Gender.choices, blank=True, default="")
    age = models.PositiveSmallIntegerField(null=True, blank=True)

    status = models.CharField(
        max_length=15,
        choices=Status.choices,
        default=Status.STUDENT,
        db_index=True,
    )
    lifecycle_school_year = models.CharField(max_length=20, blank=True, default="", db_index=True)
    graduated_at = models.DateTimeField(null=True, blank=True)
    archived_at = models.DateTimeField(null=True, blank=True)
    followup_email_sent_at = models.DateTimeField(null=True, blank=True)

    enrolled_program = models.ForeignKey(
        "Program",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="alumni_profiles",
    )
    enrolled_program_other = models.CharField(
        max_length=150,
        blank=True,
        default="",
    )
    enrolled_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"{self.user.email} profile ({self.status})"
class Submission(models.Model):
    result_id = models.CharField(
        max_length=100, unique=True, default=generate_result_id, editable=False
    )    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="submissions",
    )
    strand = models.ForeignKey("Strand", null=True, on_delete=models.SET_NULL)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.result_id
class Program(models.Model):
    name = models.CharField(max_length=150, unique=True)
    career = models.TextField(max_length=150, blank=True, null=True)
    r_fit = models.PositiveSmallIntegerField(default=0)
    i_fit = models.PositiveSmallIntegerField(default=0)
    a_fit = models.PositiveSmallIntegerField(default=0)
    s_fit = models.PositiveSmallIntegerField(default=0)
    e_fit = models.PositiveSmallIntegerField(default=0)
    c_fit = models.PositiveSmallIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    
    def __str__(self):
        return self.name

class University(models.Model):
    name = models.CharField(max_length=200, unique=True)
    address = models.CharField(max_length=255, blank=True, null=True)
    barangay = models.CharField(max_length=100, blank=True, null=True)
    type = models.CharField(max_length=100, null=True, blank=True)
    city = models.CharField(max_length=100, blank=True, null=True)
    province = models.CharField(max_length=100, default="Laguna", blank=True, null=True)
    email = models.CharField(max_length=255, blank=True, null=True)
    phone = models.CharField(max_length=100, blank=True, null=True)
    facebook = models.URLField(blank=True, null=True)
    website = models.URLField(blank=True, null=True)
    admission_requirements = models.TextField(blank=True, null=True)  
    scholarship_available = models.BooleanField(default=False, null=True, blank=True)
    is_archived = models.BooleanField(default=False, db_index=True)
    archived_at = models.DateTimeField(null=True, blank=True)
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)
    programs = models.ManyToManyField(
        Program, through="UniversityProgram", related_name="universities"
    )
    class Meta:
        verbose_name_plural = "Universities"

    def __str__(self):
        return self.name
    
class UniversityProgram(models.Model):
    university = models.ForeignKey(
        University, to_field="name", db_column="university_name",
        on_delete=models.CASCADE,
    )

    program = models.ForeignKey(
        Program, to_field="name", db_column="program_name",
        on_delete=models.CASCADE,
    )
    class Meta:
        unique_together = ("university", "program")

    def __str__(self):
        return f"{self.university.name} - {self.program.name}"


class RiasecQuestion(models.Model):
    class Category(models.TextChoices):
        REALISTIC = "R", "Realistic"
        INVESTIGATIVE = "I", "Investigative"
        ARTISTIC = "A", "Artistic"
        SOCIAL = "S", "Social"
        ENTERPRISING = "E", "Enterprising"
        CONVENTIONAL = "C", "Conventional"

    question = models.TextField(max_length=255)
    category = models.CharField(max_length=1, choices=Category.choices)

    class Meta:
        ordering = ["id"]

    def __str__(self):
        return self.question

class RiasecAnswer(models.Model):
    submission = models.ForeignKey(Submission, on_delete=models.CASCADE, related_name="riasec_answers")
    question = models.ForeignKey(RiasecQuestion, on_delete=models.CASCADE)
    value = models.PositiveSmallIntegerField()  
    class Meta:
        unique_together = ("submission", "question")

class Strand(models.Model):
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name
    
class Subject(models.Model):
    class Category(models.TextChoices):
        CORE = "core", "Core"
        APPLIED = "applied", "Applied"
        SPECIALIZED = "specialized", "Specialized"

    class GradeLevel(models.IntegerChoices):
        GRADE_11 = 11, "Grade 11"
        GRADE_12 = 12, "Grade 12"

    name = models.CharField(max_length=100, unique=True)
    grade_level = models.PositiveSmallIntegerField(choices=GradeLevel.choices)
    category = models.CharField(max_length=50, choices=Category.choices)
    strands = models.ManyToManyField(
        Strand, through="StrandSubject", related_name="subjects"
    )

    class Meta:
        ordering = ["grade_level", "category", "name"]

    def __str__(self):
        return self.name

class StrandSubject(models.Model):
    strand = models.ForeignKey(Strand, to_field="name", db_column="strand_name",on_delete=models.CASCADE)
    subject = models.ForeignKey(Subject, to_field="name", db_column="subject_name", on_delete=models.CASCADE)

    class Meta:
        unique_together = ("strand", "subject")

    def __str__(self):
        return f"{self.strand.name} - {self.subject.name}"


class GradeBand(models.TextChoices):
    OUTSTANDING = "90-100", "90–100"
    VERY_SATISFACTORY = "85-89", "85–89"
    SATISFACTORY = "80-84", "80–84"
    FAIRLY_SATISFACTORY = "75-79", "75–79"
    BELOW_75 = "below-75", "Below 75"


def categorize_grade(grade):
    if grade >= 90:
        return GradeBand.OUTSTANDING
    if grade >= 85:
        return GradeBand.VERY_SATISFACTORY
    if grade >= 80:
        return GradeBand.SATISFACTORY
    if grade >= 75:
        return GradeBand.FAIRLY_SATISFACTORY
    return GradeBand.BELOW_75
class AcademicInformation(models.Model):
    submission = models.ForeignKey(Submission, on_delete=models.CASCADE, related_name="grades")
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE)
    grade = models.CharField(max_length=10, choices=GradeBand.choices)

    class Meta:
        unique_together = ("submission", "subject")

class RiasecScore(models.Model):
    submission = models.ForeignKey(Submission, on_delete=models.CASCADE, related_name="riasec_scores")
    category = models.CharField(max_length=1) 
    percentage = models.PositiveSmallIntegerField() 

    class Meta:
        unique_together = ("submission", "category")

class Recommendation(models.Model):
    submission = models.ForeignKey(Submission, on_delete=models.CASCADE, related_name="recommendations")
    program = models.ForeignKey(Program, on_delete=models.CASCADE)
    rank = models.PositiveSmallIntegerField()

    class Meta:
        unique_together = ("submission", "program")
        ordering = ["rank"]

class AdminAccess(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="admin_access",
    )
    can_edit_tables = models.BooleanField(default=False)
    can_train_model = models.BooleanField(default=False)
    can_manage_users = models.BooleanField(default=True)

    def __str__(self):
        return f"AdminAccess({self.user.username})"

class AuditLog(models.Model):
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="audit_logs",
    )
    action = models.CharField(max_length=32)
    target = models.CharField(max_length=120)
    details = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        actor_label = self.actor.email or self.actor.username if self.actor else "System"
        return f"[{self.action}] {self.target} by {actor_label}"