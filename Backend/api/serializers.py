from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.validators import URLValidator
from rest_framework import serializers
from .models import (
    Program,
    University,
    Submission,
    RiasecAnswer,
    AcademicInformation,
    RiasecQuestion,
    Subject,
    Strand,
    GradeBand,
)


class UniversitySerializer(serializers.ModelSerializer):
    programs = serializers.SerializerMethodField()
    program_ids = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Program.objects.filter(is_active=True),
        source="programs",
        write_only=True,
        required=False,
    )

    class Meta:
        model = University
        fields = "__all__"
        extra_kwargs = {
            "name": {"required": True, "allow_blank": False},
            "type": {"required": True, "allow_blank": False, "allow_null": False},
            "address": {"required": True, "allow_blank": False, "allow_null": False},
            "barangay": {"required": True, "allow_blank": False, "allow_null": False},
            "city": {"required": True, "allow_blank": False, "allow_null": False},
            "province": {"required": True, "allow_blank": False, "allow_null": False},
        }

    def validate_name(self, value):
        cleaned = str(value or "").strip()
        if not cleaned:
            raise serializers.ValidationError("University name is required.")
        return cleaned

    def validate_type(self, value):
        cleaned = str(value or "").strip()
        if not cleaned:
            raise serializers.ValidationError("University type is required.")
        return cleaned

    def validate_address(self, value):
        cleaned = str(value or "").strip()
        if not cleaned:
            raise serializers.ValidationError("Address is required.")
        return cleaned

    def _validate_link(self, value, label):
        if value in (None, ""):
            return None
        cleaned = str(value).strip()
        validator = URLValidator(schemes=["http", "https"])
        try:
            validator(cleaned)
        except DjangoValidationError:
            raise serializers.ValidationError(
                f"{label} must be a valid URL starting with http:// or https://."
            )
        return cleaned

    def validate_barangay(self, value):
        cleaned = str(value or "").strip()
        if not cleaned:
            raise serializers.ValidationError("Barangay is required.")
        return cleaned

    def validate_city(self, value):
        cleaned = str(value or "").strip()
        if not cleaned:
            raise serializers.ValidationError("City is required.")
        return cleaned

    def validate_province(self, value):
        cleaned = str(value or "").strip()
        if not cleaned:
            raise serializers.ValidationError("Province is required.")
        return cleaned

    def validate_website(self, value):
        return self._validate_link(value, "Website")

    def validate_facebook(self, value):
        return self._validate_link(value, "Facebook")

    def validate_admission_requirements(self, value):
        return self._validate_link(value, "Admission Details")

    def get_programs(self, obj):
        return [
            p.name
            for p in obj.programs.all()
            if getattr(p, "is_active", True)
        ]
    
class ProgramSerializer(serializers.ModelSerializer):
    universities = serializers.SerializerMethodField()
    university_ids = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=University.objects.all(),
        write_only=True,
        required=False,
    )

    class Meta:
        model = Program
        fields = "__all__"

    def get_universities(self, obj):
        # Reads from prefetched active_universities if attached, otherwise falls back safely
        universities = getattr(obj, "prefetched_active_universities", None)
        if universities is None:
            universities = list(
                obj.universities.filter(programs__is_active=True).distinct()
            )
        return UniversitySerializer(
            universities, many=True, context=self.context
        ).data

    def create(self, validated_data):
        university_list = validated_data.pop("university_ids", None)
        instance = super().create(validated_data)
        if university_list is not None:
            instance.universities.set(university_list)
        return instance

    def update(self, instance, validated_data):
        university_list = validated_data.pop("university_ids", None)
        instance = super().update(instance, validated_data)
        if university_list is not None:
            instance.universities.set(university_list)
        return instance
    
class RiasecAnswerInput(serializers.Serializer):
    question = serializers.PrimaryKeyRelatedField(queryset=RiasecQuestion.objects.all())
    value = serializers.IntegerField(min_value=0, max_value=4)


class GradeInput(serializers.Serializer):
    subject = serializers.PrimaryKeyRelatedField(queryset=Subject.objects.all())
    grade_band = serializers.ChoiceField(choices=GradeBand.choices)


class SubmissionInput(serializers.Serializer):
    strand = serializers.PrimaryKeyRelatedField(queryset=Strand.objects.all())
    riasec_answers = RiasecAnswerInput(many=True)
    grades = GradeInput(many=True, required=False)