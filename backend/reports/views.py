from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from .models import Report
from .serializers import ReportSerializer, ReportStatusSerializer
from .permissions import IsAdminUser
from rest_framework.views import APIView
from rest_framework.response import Response


class ReportCreateView(generics.CreateAPIView):
    serializer_class = ReportSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(resident=self.request.user)


class MyReportsView(generics.ListAPIView):
    serializer_class = ReportSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Report.objects.filter(
            resident=self.request.user
        ).order_by('-created_at')


class ReportDetailView(generics.RetrieveAPIView):
    serializer_class = ReportSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Report.objects.filter(
            resident=self.request.user
        )


class ReportStatusUpdateView(generics.UpdateAPIView):
    queryset = Report.objects.all()
    serializer_class = ReportStatusSerializer
    permission_classes = [IsAdminUser]
    http_method_names = ['patch', 'put']

class AdminReportsView(generics.ListAPIView):
    queryset = Report.objects.all().order_by('-created_at')
    serializer_class = ReportSerializer
    permission_classes = [IsAdminUser]

class ReportStatisticsView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        statistics = {
            'total_reports': Report.objects.count(),

            'pending_reports': Report.objects.filter(
                status='PENDING'
            ).count(),

            'in_progress_reports': Report.objects.filter(
                status='IN_PROGRESS'
            ).count(),

            'resolved_reports': Report.objects.filter(
                status='RESOLVED'
            ).count(),

            'rejected_reports': Report.objects.filter(
                status='REJECTED'
            ).count(),
        }

        return Response(statistics)