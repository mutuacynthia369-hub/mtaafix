from reports.permissions import IsAdminUser
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from .models import Property
from .serializers import PropertySerializer
from rest_framework.response import Response
from rest_framework.views import APIView


# Resident registers a property
class PropertyCreateView(generics.CreateAPIView):
    serializer_class = PropertySerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


# Resident views their own properties
class MyPropertiesView(generics.ListAPIView):
    serializer_class = PropertySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Property.objects.filter(
            owner=self.request.user
        ).order_by('-created_at')

# Administrator views all registered properties
class AdminPropertiesView(generics.ListAPIView):
    queryset = Property.objects.all().order_by('-created_at')
    serializer_class = PropertySerializer
    permission_classes = [IsAdminUser]


# Resident views details of their own property
class PropertyDetailView(generics.RetrieveAPIView):
    serializer_class = PropertySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Property.objects.filter(
            owner=self.request.user
        )

# Resident updates their own property
class PropertyUpdateView(generics.UpdateAPIView):
    serializer_class = PropertySerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ['put', 'patch']

    def get_queryset(self):
        return Property.objects.filter(
            owner=self.request.user
        )

# Resident deletes their own property
class PropertyDeleteView(generics.DestroyAPIView):
    serializer_class = PropertySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Property.objects.filter(
            owner=self.request.user
        )

# Administrator views property statistics
class PropertyStatisticsView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        statistics = {
            'total_properties': Property.objects.count(),

            'residential_properties': Property.objects.filter(
                property_type='RESIDENTIAL'
            ).count(),

            'commercial_properties': Property.objects.filter(
                property_type='COMMERCIAL'
            ).count(),

            'land_properties': Property.objects.filter(
                property_type='LAND'
            ).count(),
        }

        return Response(statistics)