from django.conf import settings
from django.db import models


class Authenticator(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    secret = models.CharField(max_length=64)
    last_step = models.BigIntegerField(default=-1)
