from rest_framework import serializers
from .models import WasteCollection


# Resident creates and views waste collection requests
class WasteCollectionSerializer(serializers.ModelSerializer):

    class Meta:
        model = WasteCollection
        fields = '__all__'

        read_only_fields = [
            'resident',
            'status',
            'created_at',
            'assigned_collector'
        ]


# Administrator approves or cancels requests
class WasteCollectionStatusSerializer(serializers.ModelSerializer):

    class Meta:
        model = WasteCollection
        fields = ['status']

    def validate_status(self, value):

        if value not in ['APPROVED', 'CANCELLED']:
            raise serializers.ValidationError(
                "Administrators can only approve or cancel requests here."
            )

        if self.instance.status != 'PENDING':
            raise serializers.ValidationError(
                "Only pending collections can be approved or cancelled."
            )

        return value


# Administrator assigns a collector
class WasteCollectionAssignmentSerializer(serializers.ModelSerializer):

    class Meta:
        model = WasteCollection
        fields = ['assigned_collector']