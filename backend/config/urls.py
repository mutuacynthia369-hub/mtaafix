from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),

    path('api/accounts/', include('accounts.urls')),

    path('api/reports/', include('reports.urls')),

    path('api/waste-collection/', include('waste_collection.urls')),

    path('api/properties/', include('properties.urls')),

    path('api/payments/', include('payments.urls')),
]
