from django.urls import path

from .views import (
    PaymentCreateView,
    MyPaymentsView,
    AdminPaymentsView,
    MpesaCallbackView
)

urlpatterns = [
    # Resident creates a payment
    path('', PaymentCreateView.as_view(), name='create-payment'),

    # Resident views own payment history
    path('my-payments/', MyPaymentsView.as_view(), name='my-payments'),

    # Administrator views all payments
    path('admin/all-payments/', AdminPaymentsView.as_view(), name='admin-all-payments'),

    # Safaricom M-Pesa callback
    path('callback/', MpesaCallbackView.as_view(), name='mpesa-callback'),
]