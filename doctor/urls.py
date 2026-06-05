from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import DoctorListAPIView, DoctorProfileViewSet, AvailabilitySlotViewSet

router = DefaultRouter()
router.register('profiles', DoctorProfileViewSet, basename='doctor-profile')
router.register('slots', AvailabilitySlotViewSet, basename='availability-slot')

urlpatterns = [
    path('profiles/all/', DoctorListAPIView.as_view(), name='doctor-all-list'),
    path('', include(router.urls)),
]
