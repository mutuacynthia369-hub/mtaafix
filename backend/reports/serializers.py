from rest_framework import serializers
from .models import Report


class ReportSerializer(serializers.ModelSerializer):

    class Meta:
        model = Report
        fields = '__all__'
        read_only_fields = ['resident', 'status', 'created_at']


class ReportStatusSerializer(serializers.ModelSerializer):

    class Meta:
        model = Report
        fields = ['status']