from django.urls import path

from .views import (
    PropertyCreateView,
    MyPropertiesView,
    AdminPropertiesView,
    PropertyDetailView,
    PropertyUpdateView,
    PropertyDeleteView,
    PropertyStatisticsView
)


urlpatterns = [
    # Resident endpoints
    path(
        '',
        PropertyCreateView.as_view(),
        name='create-property'
    ),

    path(
        'my-properties/',
        MyPropertiesView.as_view(),
        name='my-properties'
    ),

    path(
        '<int:pk>/',
        PropertyDetailView.as_view(),
        name='property-detail'
    ),

    path(
        '<int:pk>/update/',
        PropertyUpdateView.as_view(),
        name='property-update'
    ),

    path(
        '<int:pk>/delete/',
        PropertyDeleteView.as_view(),
        name='property-delete'
    ),

    # Admin endpoints
    path(
        'admin/all-properties/',
        AdminPropertiesView.as_view(),
        name='admin-all-properties'
    ),

    path(
        'admin/statistics/',
        PropertyStatisticsView.as_view(),
        name='property-statistics'
    ),
]