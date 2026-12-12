from django.urls import path
from .views import (
    ReportCreateView,
    MyReportsView,
    ReportDetailView,
    ReportStatusUpdateView,
    AdminReportsView,
    ReportStatisticsView
)

urlpatterns = [
    path('', ReportCreateView.as_view(), name='create-report'),

    path('my-reports/', MyReportsView.as_view(), name='my-reports'),

    path('<int:pk>/', ReportDetailView.as_view(), name='report-detail'),

    path(
        '<int:pk>/status/',
        ReportStatusUpdateView.as_view(),
        name='update-report-status'
    ),

    path(
        'admin/all-reports/',
        AdminReportsView.as_view(),
        name='admin-all-reports'
    ),

    path(
        'admin/statistics/',
        ReportStatisticsView.as_view(),
        name='report-statistics'
    ),
]