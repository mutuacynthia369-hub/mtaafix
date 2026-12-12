from django.db import models
from django.conf import settings


class WasteCollection(models.Model):

    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('APPROVED', 'Approved'),
        ('ASSIGNED', 'Assigned'),
        ('COLLECTED', 'Collected'),
        ('CANCELLED', 'Cancelled'),
    ]

    resident = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='waste_collections'
    )

    assigned_collector = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name='assigned_waste_collections',
        null=True,
        blank=True
    )

    location = models.CharField(max_length=255)

    waste_type = models.CharField(max_length=100)

    description = models.TextField(blank=True, null=True)

    collection_date = models.DateField()

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='PENDING'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.waste_type} - {self.resident.username}"