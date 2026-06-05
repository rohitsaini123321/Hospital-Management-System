from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PatientProfileViewSet, AppointmentViewSet, MedicalRecordViewSet

router = DefaultRouter()
router.register('profiles', PatientProfileViewSet, basename='patient-profile')
router.register('appointments', AppointmentViewSet, basename='appointment')
router.register('records', MedicalRecordViewSet, basename='medical-record')

urlpatterns = [
    path('', include(router.urls)),
]
