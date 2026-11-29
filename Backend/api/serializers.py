from rest_framework import serializers
from .models import University, Program

class UniversitySerializer(serializers.ModelSerializer):
    programs = serializers.SlugRelatedField(many=True, read_only=True, slug_field="name")
    class Meta:
        model = University
        fields = "__all__"

class ProgramSerializer(serializers.ModelSerializer):
    universities = UniversitySerializer(many=True, read_only=True
    )
    class Meta:
        model = Program
        fields = "__all__"