from django.db import models
from django.contrib.auth.models import AbstractUser

# Create your models here.

class Program(models.Model):
    name = models.CharField(max_length=150, unique=True)
    career = models.CharField(max_length=150, blank=True, null=True)
    
    def __str__(self):
        return self.name

class University(models.Model):
    name = models.CharField(max_length=200, unique=True)
    address = models.CharField(max_length=255, blank=True, null=True)
    barangay = models.CharField(max_length=100, blank=True, null=True)
    city = models.CharField(max_length=100, blank=True, null=True)
    province = models.CharField(max_length=100, default="Laguna", blank=True, null=True)
    email = models.CharField(max_length=255, blank=True, null=True)
    phone = models.CharField(max_length=20, blank=True, null=True)
    facebook = models.URLField(blank=True, null=True)
    website = models.URLField(blank=True, null=True)
    min_tuition = models.PositiveIntegerField(default=0, null=True, blank=True)
    max_tuition = models.PositiveIntegerField(default=0, null=True, blank=True)
    admission_requirements = models.TextField(blank=True, null=True)  
    scholarship_available = models.BooleanField(default=False, null=True, blank=True)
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
    