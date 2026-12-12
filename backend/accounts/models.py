from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):

    ROLE_CHOICES=[
        ('RESIDENT', 'Resident'),
        ('ADMIN', 'Administrator'),
        ('COLLECTOR', 'Garbage Collector'),
    ]

    role = models.CharField(
        max_length=20,
        choices= ROLE_CHOICES,
        default='RESIDENT'
    )


    phone_number = models.CharField(
        max_length=15,
        unique=True,
        null=True,
        blank=True
    )

    def __str__(self):
        return self.username
