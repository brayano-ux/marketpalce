from django.urls import path
from . import views

urlpatterns = [
    path('inscription/', views.inscription, name='inscription'),
    path('verification-otp/', views.verification_otp, name='verification_otp'),
    path('renvoi-otp/', views.renvoi_otp, name='renvoi_otp'),
    path('connexion/', views.connexion_view, name='connexion'),
    path('dashboard/', views.dashboard, name='dashboard'),
]