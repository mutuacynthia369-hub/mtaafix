from django.db import models
from django.conf import settings


class Property(models.Model):

    PROPERTY_TYPES = [
        ('RESIDENTIAL', 'Residential'),
        ('COMMERCIAL', 'Commercial'),
        ('LAND', 'Land'),
    ]

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='properties'
    )

    property_name = models.CharField(max_length=150)

    property_type = models.CharField(
        max_length=20,
        choices=PROPERTY_TYPES
    )

    location = models.CharField(max_length=255)

    description = models.TextField(blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.property_name