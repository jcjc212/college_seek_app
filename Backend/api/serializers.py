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