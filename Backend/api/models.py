from django.db import models
from django.contrib.auth.models import AbstractUser

# Create your models here.

class Program(models.Model):
    name = models.CharField(unique=True, max_length=150)

    def __str__(self):
        return self.name

class Career(models.Model):
    name = models.CharField(unique=True, max_length=150)
    program = models.ManyToManyField(Program, related_name='careers')

    def __str__(self):
        return self.name

class University(models.Model):
    name = models.CharField(max_length=200)
    address = models.CharField(max_length=255, blank=True)
    barangay = models.CharField(max_length=100)
    city = models.CharField(max_length=100)
    province = models.CharField(max_length=100, default="Laguna")
    email = models.TextField(blank=True, null=True)   # some have multiple, ";"-separated
    phone = models.TextField(blank=True, null=True)   # same
    website = models.URLField(blank=True, null=True)
    facebook = models.URLField(blank=True, null=True)
    min_tuition = models.PositiveIntegerField(default=0)
    max_tuition = models.PositiveIntegerField(default=0)
    scholarship_available = models.BooleanField(default=False)
    programs = models.ManyToManyField(
        Program, through="UniversityProgram", related_name="universities"
    )
    class Meta:
        verbose_name_plural = "Universities"

    def __str__(self):
        return self.name
    
class UniversityProgram(models.Model):
    university = models.ForeignKey(University, on_delete=models.CASCADE)
    program = models.ForeignKey(Program, on_delete=models.CASCADE)

    class Meta:
        unique_together = ("university", "program")

    def __str__(self):
        return f"{self.university.name} - {self.program.name}"

class AdmissionPeriod(models.Model):
    university = models.ForeignKey(
        University, on_delete=models.CASCADE, related_name="admission_periods"
    )
    start_date = models.DateField()
    end_date = models.DateField()

class AdmissionRequirement(models.Model):
    name = models.CharField(max_length=150, unique=True)
    universities = models.ManyToManyField(University, related_name="requirements")
