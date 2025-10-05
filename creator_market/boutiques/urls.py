from django.urls import path
from .views import boutique,beauter
urlpatterns = [
     path("templates/",boutique,name='boutique'),
     path("beauter/",beauter , name='beauter'),
 ]
 