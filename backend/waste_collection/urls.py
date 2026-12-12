from django.urls import path

from .views import (
    WasteCollectionCreateView,
    MyWasteCollectionsView,
    AdminWasteCollectionsView,
    WasteCollectionStatusUpdateView,
    AssignWasteCollectorView,
    MyAssignedCollectionsView,
    CollectorCompleteCollectionView,
    WasteCollectionStatisticsView
)


urlpatterns = [
    # Resident endpoints
    path(
        '',
        WasteCollectionCreateView.as_view(),
        name='create-waste-collection'
    ),

    path(
        'my-collections/',
        MyWasteCollectionsView.as_view(),
        name='my-waste-collections'
    ),

    # Admin endpoints
    path(
        'admin/all-collections/',
        AdminWasteCollectionsView.as_view(),
        name='admin-all-collections'
    ),

    path(
        '<int:pk>/status/',
        WasteCollectionStatusUpdateView.as_view(),
        name='update-waste-collection-status'
    ),

    path(
        '<int:pk>/assign-collector/',
        AssignWasteCollectorView.as_view(),
        name='assign-waste-collector'
    ),

    path(
        'admin/statistics/',
        WasteCollectionStatisticsView.as_view(),
        name='waste-collection-statistics'
    ),

    # Collector endpoints
    path(
        'collector/my-collections/',
        MyAssignedCollectionsView.as_view(),
        name='collector-my-collections'
    ),

    path(
        'collector/<int:pk>/complete/',
        CollectorCompleteCollectionView.as_view(),
        name='collector-complete-collection'
    ),
]