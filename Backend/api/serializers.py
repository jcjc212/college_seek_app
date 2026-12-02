from rest_framework import serializers
from .models import (
    University,
    Program,
    UniversityProgram,
    Submission,
    RiasecAnswer,
    AcademicInformation,
    RiasecQuestion,
    Subject,
    Strand,
)


class UniversitySerializer(serializers.ModelSerializer):
    programs = serializers.SlugRelatedField(many=True, read_only=True, slug_field="name")

    class Meta:
        model = University
        fields = "__all__"


class ProgramSerializer(serializers.ModelSerializer):
    universities = UniversitySerializer(many=True, read_only=True)
    university_ids = serializers.PrimaryKeyRelatedField(
        queryset=University.objects.all(),
        many=True,
        write_only=True,
        required=False,
    )

    class Meta:
        model = Program
        fields = "__all__"

    def update(self, instance, validated_data):
        universities = validated_data.pop("university_ids", None)
        instance = super().update(instance, validated_data)
        if universities is not None:
            UniversityProgram.objects.filter(program=instance).delete()
            UniversityProgram.objects.bulk_create(
                [UniversityProgram(university=u, program=instance) for u in universities]
            )
        return instance


class RiasecAnswerInput(serializers.Serializer):
    question = serializers.PrimaryKeyRelatedField(queryset=RiasecQuestion.objects.all())
    value = serializers.IntegerField(min_value=1, max_value=5)


class GradeInput(serializers.Serializer):
    subject = serializers.PrimaryKeyRelatedField(queryset=Subject.objects.all())
    grade = serializers.DecimalField(max_digits=5, decimal_places=2, min_value=0, max_value=100)


class SubmissionInput(serializers.Serializer):
    strand = serializers.PrimaryKeyRelatedField(queryset=Strand.objects.all())
    riasec_answers = RiasecAnswerInput(many=True)
    grades = GradeInput(many=True, required=False)