# models.py
from django.contrib.auth.models import AbstractUser
from django.db import models
import random
import string
from datetime import datetime, timedelta
from django.utils import timezone

class User(AbstractUser):
    email = models.EmailField(unique=True)
    is_verified = models.BooleanField(default=False)
    otp_code = models.CharField(max_length=6, blank=True, null=True)
    otp_created_at = models.DateTimeField(blank=True, null=True)
    
    # Champs supplémentaires
    date_created = models.DateTimeField(auto_now_add=True)
    last_login_attempt = models.DateTimeField(blank=True, null=True)
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']
    
    def generate_otp(self):
        """Génère un code OTP à 6 chiffres"""
        self.otp_code = ''.join(random.choices(string.digits, k=6))
        self.otp_created_at = timezone.now()
        self.save()
        return self.otp_code
    
    def is_otp_valid(self):
        """Vérifie si le code OTP est encore valide (5 minutes)"""
        if not self.otp_created_at:
            return False
        return timezone.now() - self.otp_created_at < timedelta(minutes=5)
    
    def clear_otp(self):
        """Efface le code OTP après utilisation"""
        self.otp_code = None
        self.otp_created_at = None
        self.save()
    
    def __str__(self):
        return self.email