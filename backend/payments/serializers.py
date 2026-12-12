from decimal import Decimal

from rest_framework import serializers
from .models import Payment


COLLECTION_FEE = Decimal("500.00")


class PaymentSerializer(serializers.ModelSerializer):

    class Meta:
        model = Payment
        fields = '__all__'

        read_only_fields = [
            'resident',
            'amount',
            'payment_status',
            'mpesa_receipt_number',
            'checkout_request_id',
            'created_at'
        ]

    def validate_waste_collection(self, value):

        request = self.context.get('request')

        if value.resident != request.user:
            raise serializers.ValidationError(
                "You can only pay for your own waste collection requests."
            )

        if value.status not in ['APPROVED', 'ASSIGNED']:
            raise serializers.ValidationError(
                "Your waste collection request must be approved before payment."
            )

        existing_payment = Payment.objects.filter(
            waste_collection=value,
            payment_status__in=['PENDING', 'COMPLETED']
        ).exists()

        if existing_payment:
            raise serializers.ValidationError(
                "A pending or completed payment already exists for this collection."
            )

        return value

    def create(self, validated_data):

        validated_data['amount'] = COLLECTION_FEE

        return super().create(validated_data)