from rest_framework import serializers
from .models import University

class UniversitySerializer(serializers.ModelSerializer):
    programs = serializers.SlugRelatedField(many=True, read_only=True, slug_field="name")
    class Meta:
        model = University
        fields = "__all__"
    