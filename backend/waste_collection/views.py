from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import ValidationError

from .models import WasteCollection

from .serializers import (
    WasteCollectionSerializer,
    WasteCollectionStatusSerializer,
    WasteCollectionAssignmentSerializer
)

from .permissions import IsAdminUser, IsCollectorUser

from payments.models import Payment


# Resident submits a waste collection request
class WasteCollectionCreateView(generics.CreateAPIView):

    serializer_class = WasteCollectionSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(resident=self.request.user)


# Resident views their own collection requests
class MyWasteCollectionsView(generics.ListAPIView):

    serializer_class = WasteCollectionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        return WasteCollection.objects.filter(
            resident=self.request.user
        ).order_by('-created_at')


# Administrator views all collection requests
class AdminWasteCollectionsView(generics.ListAPIView):

    queryset = WasteCollection.objects.all().order_by('-created_at')
    serializer_class = WasteCollectionSerializer
    permission_classes = [IsAdminUser]


# Administrator updates collection status
class WasteCollectionStatusUpdateView(generics.UpdateAPIView):

    queryset = WasteCollection.objects.all()
    serializer_class = WasteCollectionStatusSerializer
    permission_classes = [IsAdminUser]

    http_method_names = ['patch', 'put']


# Administrator assigns a collector
class AssignWasteCollectorView(generics.UpdateAPIView):

    queryset = WasteCollection.objects.all()
    serializer_class = WasteCollectionAssignmentSerializer
    permission_classes = [IsAdminUser]

    http_method_names = ['patch']

    def perform_update(self, serializer):

        collection = serializer.instance

        # Only approved collections can be assigned
        if collection.status != 'APPROVED':
            raise ValidationError(
                "Only approved waste collections can be assigned."
            )

        # Check whether the resident has completed payment
        payment_completed = Payment.objects.filter(
            waste_collection=collection,
            payment_status='COMPLETED'
        ).exists()

        if not payment_completed:
            raise ValidationError(
                "The resident must complete payment before collector assignment."
            )

        # Check that the selected user is a collector
        collector = serializer.validated_data.get(
            'assigned_collector'
        )

        if collector and collector.role != 'COLLECTOR':
            raise ValidationError(
                "Only registered collectors can be assigned."
            )

        serializer.save(status='ASSIGNED')


# Collector views their assigned collections
class MyAssignedCollectionsView(generics.ListAPIView):

    serializer_class = WasteCollectionSerializer
    permission_classes = [IsCollectorUser]

    def get_queryset(self):

        return WasteCollection.objects.filter(
            assigned_collector=self.request.user
        ).order_by('-created_at')


# Collector marks an assigned collection as completed
class CollectorCompleteCollectionView(generics.UpdateAPIView):

    serializer_class = WasteCollectionStatusSerializer
    permission_classes = [IsCollectorUser]

    http_method_names = ['patch']

    def get_queryset(self):

        return WasteCollection.objects.filter(
            assigned_collector=self.request.user,
            status='ASSIGNED'
        )

    def perform_update(self, serializer):

        serializer.save(status='COLLECTED')


# Administrator views waste collection statistics
class WasteCollectionStatisticsView(APIView):

    permission_classes = [IsAdminUser]

    def get(self, request):

        statistics = {

            'total_collections': WasteCollection.objects.count(),

            'pending_collections': WasteCollection.objects.filter(
                status='PENDING'
            ).count(),

            'approved_collections': WasteCollection.objects.filter(
                status='APPROVED'
            ).count(),

            'assigned_collections': WasteCollection.objects.filter(
                status='ASSIGNED'
            ).count(),

            'collected_collections': WasteCollection.objects.filter(
                status='COLLECTED'
            ).count(),

            'cancelled_collections': WasteCollection.objects.filter(
                status='CANCELLED'
            ).count(),
        }

        return Response(statistics)