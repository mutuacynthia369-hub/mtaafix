from decimal import Decimal

from django.db import transaction

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework import status

from .models import Payment
from .serializers import PaymentSerializer
from .mpesa import initiate_stk_push


# RESIDENT CREATES PAYMENT AND RECEIVES STK PUSH
class PaymentCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):

        serializer = PaymentSerializer(
            data=request.data,
            context={"request": request}
        )

        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )

        # Assign the logged-in resident.
        payment = serializer.save(resident=request.user)

        try:
            mpesa_response = initiate_stk_push(
                phone_number=payment.phone_number,
                amount=payment.amount,
                account_reference=f"MtaaFix-{payment.waste_collection.id}"
            )

            payment.checkout_request_id = mpesa_response.get(
                "CheckoutRequestID"
            )

            payment.save(update_fields=["checkout_request_id"])

            return Response(
                {
                    "message": "STK Push sent successfully.",
                    "payment": PaymentSerializer(payment).data,
                    "mpesa_response": mpesa_response
                },
                status=status.HTTP_200_OK
            )

        except Exception as error:

            payment.payment_status = "FAILED"
            payment.save(update_fields=["payment_status"])

            print("MPESA PAYMENT ERROR:", str(error))

            return Response(
                {
                    "error": "Failed to initiate M-Pesa payment.",
                    "details": str(error)
                },
                status=status.HTTP_400_BAD_REQUEST
            )


# RESIDENT VIEWS THEIR OWN PAYMENTS
class MyPaymentsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        payments = Payment.objects.filter(
            resident=request.user
        ).order_by("-created_at")

        serializer = PaymentSerializer(
            payments,
            many=True
        )

        return Response(serializer.data)


# ADMIN VIEWS ALL PAYMENTS
class AdminPaymentsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        if not request.user.is_staff and request.user.role != "ADMIN":
            return Response(
                {
                    "error": "You are not authorized to view payments."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        payments = Payment.objects.all().order_by("-created_at")

        serializer = PaymentSerializer(
            payments,
            many=True
        )

        return Response(serializer.data)


# SAFARICOM M-PESA CALLBACK
class MpesaCallbackView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):

        print("M-PESA CALLBACK RECEIVED!")
        print("CALLBACK DATA:", request.data)

        checkout_id = None

        try:
            stk_callback = request.data["Body"]["stkCallback"]

            checkout_id = stk_callback["CheckoutRequestID"]
            result_code = int(stk_callback["ResultCode"])

            with transaction.atomic():

                payment = Payment.objects.select_for_update().get(
                    checkout_request_id=checkout_id
                )

                # Prevent duplicate callback processing.
                if payment.payment_status in ["COMPLETED", "FAILED"]:
                    return Response(
                        {
                            "ResultCode": 0,
                            "ResultDesc": "Callback already processed."
                        },
                        status=status.HTTP_200_OK
                    )

                # Handle cancelled or unsuccessful payment.
                if result_code != 0:

                    payment.payment_status = "FAILED"
                    payment.save(update_fields=["payment_status"])

                    print("M-PESA PAYMENT FAILED:", result_code)

                    return Response(
                        {
                            "ResultCode": 0,
                            "ResultDesc": "Payment failure recorded."
                        },
                        status=status.HTTP_200_OK
                    )

                # Extract successful payment information.
                callback_items = stk_callback.get(
                    "CallbackMetadata", {}
                ).get("Item", [])

                metadata = {
                    item.get("Name"): item.get("Value")
                    for item in callback_items
                }

                receipt_number = metadata.get("MpesaReceiptNumber")
                amount = metadata.get("Amount")
                phone_number = metadata.get("PhoneNumber")

                if not receipt_number or amount is None or phone_number is None:
                    return Response(
                        {
                            "ResultCode": 1,
                            "ResultDesc": "Missing payment details."
                        },
                        status=status.HTTP_400_BAD_REQUEST
                    )

                # Verify payment amount.
                if Decimal(str(amount)) != payment.amount:
                    return Response(
                        {
                            "ResultCode": 1,
                            "ResultDesc": "Payment amount does not match."
                        },
                        status=status.HTTP_400_BAD_REQUEST
                    )

                # Verify payment phone number.
                if str(phone_number) != str(payment.phone_number):
                    return Response(
                        {
                            "ResultCode": 1,
                            "ResultDesc": "Phone number does not match."
                        },
                        status=status.HTTP_400_BAD_REQUEST
                    )

                # Prevent duplicate receipt numbers.
                if Payment.objects.filter(
                    mpesa_receipt_number=receipt_number
                ).exclude(id=payment.id).exists():

                    return Response(
                        {
                            "ResultCode": 1,
                            "ResultDesc": "Receipt number already used."
                        },
                        status=status.HTTP_400_BAD_REQUEST
                    )

                # Complete payment after verification.
                payment.mpesa_receipt_number = receipt_number
                payment.payment_status = "COMPLETED"

                payment.save(
                    update_fields=[
                        "mpesa_receipt_number",
                        "payment_status"
                    ]
                )

                print("M-PESA PAYMENT COMPLETED:", receipt_number)

            return Response(
                {
                    "ResultCode": 0,
                    "ResultDesc": "Payment processed successfully."
                },
                status=status.HTTP_200_OK
            )

        except Payment.DoesNotExist:

            print("PAYMENT NOT FOUND:", checkout_id)

            return Response(
                {
                    "ResultCode": 1,
                    "ResultDesc": "Payment not found."
                },
                status=status.HTTP_404_NOT_FOUND
            )

        except (KeyError, TypeError, ValueError) as error:

            print("CALLBACK PROCESSING ERROR:", str(error))

            return Response(
                {
                    "ResultCode": 1,
                    "ResultDesc": "Invalid callback data."
                },
                status=status.HTTP_400_BAD_REQUEST
            )