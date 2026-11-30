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
    programs = serializers.SlugRelatedField(
        many=True, read_only=True, slug_field="name"
    )
    program_ids = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Program.objects.all(),
        source="programs",
        required=False,
    )

    class Meta:
        model = University
        fields = "__all__"

class ProgramSerializer(serializers.ModelSerializer):
    universities = UniversitySerializer(many=True, read_only=True)
    university_ids = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=University.objects.all(),
        write_only=True,
        required=False,
    )

    class Meta:
        model = Program
        fields = "__all__"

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
    
    universities = UniversitySerializer(many=True, read_only=True)
    university_ids = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=University.objects.all(),
        write_only=True,
        required=False,
    )

    class Meta:
        model = Program
        fields = "__all__"

    def update(self, instance, validated_data):
        university_list = validated_data.pop("university_ids", None)
        instance = super().update(instance, validated_data)
        if university_list is not None:
            instance.universities.set(university_list)
        return instance
class RiasecAnswerInput(serializers.Serializer):
    question = serializers.PrimaryKeyRelatedField(queryset=RiasecQuestion.objects.all())
    value = serializers.IntegerField(min_value=1, max_value=5)
class GradeInput(serializers.Serializer):
    subject = serializers.PrimaryKeyRelatedField(
        queryset=Subject.objects.all()
    )
    grade_band = serializers.ChoiceField(
        choices=GradeBand.choices
    )
    
class SubmissionInput(serializers.Serializer):
    strand = serializers.PrimaryKeyRelatedField(queryset=Strand.objects.all())
    riasec_answers = RiasecAnswerInput(many=True)
    grades = GradeInput(many=True, required=False)
