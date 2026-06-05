from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import PatientProfile, Appointment, MedicalRecord
from .serializers import PatientProfileSerializer, AppointmentSerializer, MedicalRecordSerializer
from core.permissions import IsPatient, IsDoctor, IsStaff, IsOwnerOrStaffReadOnly

class PatientProfileViewSet(viewsets.ModelViewSet):
    queryset = PatientProfile.objects.all()
    serializer_class = PatientProfileSerializer

    def get_permissions(self):
        if self.action in ['update', 'partial_update', 'destroy']:
            return [permissions.IsAuthenticated(), IsOwnerOrStaffReadOnly()]
        elif self.action == 'create':
            return [permissions.IsAuthenticated()]
        # Staff and doctor can view patient list/profiles
        return [permissions.IsAuthenticated()]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['get', 'put', 'patch'], permission_classes=[permissions.IsAuthenticated, IsPatient])
    def me(self, request):
        """
        Endpoint to retrieve/update the current patient's profile.
        """
        try:
            profile = request.user.patient_profile
        except PatientProfile.DoesNotExist:
            if request.method == 'GET':
                return Response({"detail": "Patient profile not found."}, status=status.HTTP_404_NOT_FOUND)
            # Create a shell profile for PUT/PATCH
            profile = PatientProfile.objects.create(
                user=request.user,
                date_of_birth="2000-01-01",
                gender=PatientProfile.GenderChoices.OTHER,
                blood_group=PatientProfile.BloodGroupChoices.O_POS,
                address="TBD",
                emergency_contact_name="TBD",
                emergency_contact_phone="000"
            )

        if request.method == 'GET':
            serializer = self.get_serializer(profile)
            return Response(serializer.data)
            
        serializer = self.get_serializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class AppointmentViewSet(viewsets.ModelViewSet):
    serializer_class = AppointmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated:
            return Appointment.objects.none()
            
        if user.role == 'PATIENT':
            try:
                return Appointment.objects.filter(patient=user.patient_profile)
            except PatientProfile.DoesNotExist:
                return Appointment.objects.none()
                
        elif user.role == 'DOCTOR':
            try:
                return Appointment.objects.filter(doctor=user.doctor_profile)
            except DoctorProfile.DoesNotExist:
                return Appointment.objects.none()
                
        # Staff and admins can see all appointments
        return Appointment.objects.all()

    def perform_create(self, serializer):
        serializer.save()


class MedicalRecordViewSet(viewsets.ModelViewSet):
    serializer_class = MedicalRecordSerializer

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [permissions.IsAuthenticated(), IsDoctor()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated:
            return MedicalRecord.objects.none()
            
        if user.role == 'PATIENT':
            try:
                return MedicalRecord.objects.filter(patient=user.patient_profile)
            except PatientProfile.DoesNotExist:
                return MedicalRecord.objects.none()
                
        elif user.role == 'DOCTOR':
            try:
                return MedicalRecord.objects.filter(doctor=user.doctor_profile)
            except DoctorProfile.DoesNotExist:
                return MedicalRecord.objects.none()
                
        # Staff and admins can see all medical records
        return MedicalRecord.objects.all()
