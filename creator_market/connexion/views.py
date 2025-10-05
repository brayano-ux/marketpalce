from django.shortcuts import render, redirect
from django.http import JsonResponse
from django.contrib.auth import get_user_model
from django.contrib.auth.hashers import make_password
from django.core.mail import send_mail
from django.core.mail.message import EmailMessage
from django.conf import settings
from django.utils import timezone
from datetime import timedelta
import random
import string
import logging

logger = logging.getLogger(__name__)
User = get_user_model()


def inscription(request):
    """Inscription avec envoi OTP par email - Version corrigée"""
    if request.method == "POST":
        username = request.POST.get("username", "").strip()
        email = request.POST.get("email", "").strip().lower()
        password = request.POST.get("password", "")

        # Validation des données
        if not all([username, email, password]):
            return JsonResponse({
                "success": False, 
                "message": "Tous les champs sont obligatoires."
            })

        # Validation de l'email
        if "@" not in email or "." not in email.split("@")[-1]:
            return JsonResponse({
                "success": False, 
                "message": "Veuillez entrer une adresse email valide."
            })

        # Vérifications d'existence
        if User.objects.filter(email=email).exists():
            return JsonResponse({
                "success": False, 
                "message": "Cet email est déjà utilisé."
            })

        if User.objects.filter(username=username).exists():
            return JsonResponse({
                "success": False, 
                "message": "Ce nom d'utilisateur est déjà pris."
            })

        try:
            # Crée utilisateur inactif
            user = User.objects.create(
                username=username,
                email=email,
                password=make_password(password),
                is_active=False,
            )

            # Génère et sauvegarde OTP
            otp = "".join(random.choices(string.digits, k=6))
            user.otp_code = otp
            user.otp_created_at = timezone.now()
            user.save()

            # Envoi d'email avec gestion d'erreur
            try:
                result = send_mail(
                    subject="[Creator Market] Votre code de vérification",
                    message=f"""Bonjour {username},

Bienvenue sur Creator Market !

Votre code de vérification est : {otp}

Ce code est valide pendant 5 minutes.

Si vous n'avez pas demandé cette inscription, ignorez ce message.

Cordialement,
L'équipe Creator Market""",
                    from_email=settings.DEFAULT_FROM_EMAIL,
                    recipient_list=[email],
                    fail_silently=False,
                )
                
                logger.info(f"Email OTP envoyé à {email}. Résultat: {result}")
                
            except Exception as email_error:
                logger.error(f"Erreur email pour {email}: {str(email_error)}")
                user.delete()  # Nettoie l'utilisateur créé
                
                return JsonResponse({
                    "success": False,
                    "message": "Erreur lors de l'envoi de l'email. Veuillez réessayer."
                })

            # Sauvegarde en session
            request.session["pending_user_id"] = user.id
            request.session["pending_user_email"] = email
            request.session.set_expiry(300)  # Expire après 5 minutes

            return JsonResponse({
                "success": True, 
                "message": "Compte créé ! Vérifiez votre email pour le code OTP."
            })

        except Exception as e:
            logger.error(f"Erreur inscription: {str(e)}")
            return JsonResponse({
                "success": False,
                "message": "Erreur lors de la création du compte. Veuillez réessayer."
            })

    return render(request, "inscription.html")


def verification_otp(request):
    """Vérifie le code OTP - Version corrigée"""
    if request.method == "POST":
        otp_code = request.POST.get("otp_code", "").strip()
        user_id = request.session.get("pending_user_id")
        user_email = request.session.get("pending_user_email")

        if not user_id:
            return JsonResponse({
                "success": False, 
                "message": "Session expirée. Veuillez recommencer l'inscription."
            })

        try:
            user = User.objects.get(id=user_id, email=user_email, is_active=False)
        except User.DoesNotExist:
            return JsonResponse({
                "success": False, 
                "message": "Utilisateur introuvable ou déjà activé."
            })

        # Vérifie si OTP est valide
        if not is_otp_valid(user, otp_code):
            return JsonResponse({
                "success": False, 
                "message": "Code OTP invalide ou expiré."
            })

        # Active le compte
        user.is_active = True
        user.is_verified = True  # Assurez-vous que ce champ existe dans votre modèle
        user.otp_code = None
        user.otp_created_at = None
        user.save()

        # Nettoie la session
        request.session.pop("pending_user_id", None)
        request.session.pop("pending_user_email", None)

        # Connexion automatique (optionnel)
        from django.contrib.auth import login
        login(request, user)

        return JsonResponse({
            "success": True,
            "message": "Compte activé avec succès !",
            "redirect_url": "/dashboard/",
        })

    return JsonResponse({"success": False, "message": "Méthode non autorisée."})


def renvoi_otp(request):
    """Renvoie un nouveau OTP - Version corrigée"""
    if request.method == "POST":
        user_id = request.session.get("pending_user_id")
        user_email = request.session.get("pending_user_email")

        if not user_id:
            return JsonResponse({
                "success": False, 
                "message": "Session expirée. Veuillez recommencer l'inscription."
            })

        try:
            user = User.objects.get(id=user_id, email=user_email, is_active=False)
        except User.DoesNotExist:
            return JsonResponse({
                "success": False, 
                "message": "Utilisateur introuvable."
            })

        # Vérifie le délai minimum (évite le spam)
        if user.otp_created_at and timezone.now() - user.otp_created_at < timedelta(seconds=30):
            return JsonResponse({
                "success": False, 
                "message": "Veuillez patienter 30 secondes avant de demander un nouveau code."
            })

        # Génère nouveau OTP
        otp = "".join(random.choices(string.digits, k=6))
        user.otp_code = otp
        user.otp_created_at = timezone.now()
        user.save()

        # Envoi du nouvel email
        try:
            result = send_mail(
                subject="[Creator Market] Nouveau code de vérification",
                message=f"""Bonjour {user.username},

Votre nouveau code de vérification est : {otp}

Ce code est valide pendant 5 minutes.

Cordialement,
L'équipe Creator Market""",
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                fail_silently=False,
            )
            
            logger.info(f"Nouvel OTP envoyé à {user.email}")
            
        except Exception as email_error:
            logger.error(f"Erreur renvoi OTP à {user.email}: {str(email_error)}")
            return JsonResponse({
                "success": False,
                "message": "Erreur lors de l'envoi du code. Veuillez réessayer."
            })

        return JsonResponse({
            "success": True, 
            "message": "Nouveau code envoyé par email."
        })

    return JsonResponse({"success": False, "message": "Méthode non autorisée."})


def is_otp_valid(user, otp_code):
    """Vérifie si l'OTP est valide et non expiré"""
    if not user.otp_code or not user.otp_created_at:
        return False
    
    if user.otp_code != otp_code:
        return False
    
    # Vérifie l'expiration (5 minutes)
    if timezone.now() - user.otp_created_at > timedelta(minutes=5):
        return False
    
    return True


def connexion_view(request):
    """Vue de connexion"""
    return render(request, "connexion.html")


def dashboard(request):
    """Tableau de bord utilisateur"""
    if not request.user.is_authenticated:
        return redirect("connexion")
    return render(request, "acceuil.html")


def test_email_config(request):
    """Vue de test pour vérifier la configuration email"""
    if not settings.DEBUG:
        return JsonResponse({"error": "Disponible uniquement en mode DEBUG"})
    
    try:
        # Test de connexion SMTP
        from django.core.mail import get_connection
        connection = get_connection()
        connection.open()
        connection.close()
        
        # Test d'envoi
        result = send_mail(
            subject="Test de configuration email - Creator Market",
            message="Si vous recevez ce message, la configuration email fonctionne correctement !",
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[settings.EMAIL_HOST_USER],
            fail_silently=False,
        )
        
        return JsonResponse({
            "success": True,
            "message": f"Email de test envoyé avec succès !",
            "config": {
                "EMAIL_HOST": settings.EMAIL_HOST,
                "EMAIL_PORT": settings.EMAIL_PORT,
                "EMAIL_USE_TLS": settings.EMAIL_USE_TLS,
                "EMAIL_HOST_USER": settings.EMAIL_HOST_USER,
                "DEFAULT_FROM_EMAIL": settings.DEFAULT_FROM_EMAIL,
            }
        })
        
    except Exception as e:
        logger.error(f"Erreur test email: {str(e)}")
        return JsonResponse({
            "success": False,
            "error": str(e),
            "message": "Erreur de configuration email"
        })