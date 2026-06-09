from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.db.models import Q
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import DoctorProfile, AvailabilitySlot
from .serializers import (
    DoctorProfileSerializer,
    AvailabilitySlotSerializer,
    DoctorUserBasicInfoSerializer,
)
from core.permissions import IsDoctorOrReadOnly, IsDoctor
# stash apply kyo
# Key used for caching the basic doctor information list.
CACHE_KEY_DOCTOR_BASIC_INFO = 'doctor_basic_info_list'
CACHE_TIMEOUT_SECONDS = 300  # 5 minutes

class DoctorProfileViewSet(viewsets.ModelViewSet):
    queryset = DoctorProfile.objects.all()
    serializer_class = DoctorProfileSerializer
    
    def get_permissions(self):
        if self.action in ['update', 'partial_update', 'destroy']:
            return [permissions.IsAuthenticated(), IsDoctor()]
        elif self.action == 'create':
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['get', 'put', 'patch'], permission_classes=[permissions.IsAuthenticated, IsDoctor])
    def me(self, request):
        """
        Endpoint to retrieve/update the current doctor's profile.
        """
        try:
            profile = request.user.doctor_profile
        except DoctorProfile.DoesNotExist:
            if request.method == 'GET':
                return Response({"detail": "Doctor profile not found."}, status=status.HTTP_404_NOT_FOUND)
            # For PUT/PATCH, let's create the profile
            profile = DoctorProfile.objects.create(
                user=request.user,
                specialization="General Medicine",
                license_number=f"TEMP-{request.user.id}",
                consultation_fee=0.0,
                experience_years=0
            )

        if request.method == 'GET':
            serializer = self.get_serializer(profile)
            return Response(serializer.data)
            
        serializer = self.get_serializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class DoctorListAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        """Return all doctors with basic info for the AVL Doctors listing."""
        # 1. Try to get cached response from Redis.
        cached_data = cache.get(CACHE_KEY_DOCTOR_BASIC_INFO)
        if cached_data is not None:
            print('CACHE HIT: doctor_basic_info_list')
            return Response(cached_data)

        # 2. If cache miss, retrieve doctor data from the database.
        print('CACHE MISS: doctor_basic_info_list')
        User = get_user_model()
        doctors = User.objects.filter(role=User.Role.DOCTOR).select_related('doctor_profile')
        doctors = doctors.filter(Q(doctor_profile__is_available=True) | Q(doctor_profile__isnull=True))
        serializer = DoctorUserBasicInfoSerializer(doctors, many=True)
        response_data = serializer.data

        # 3. Store the serialized response in Redis for 5 minutes.
        cache.set(CACHE_KEY_DOCTOR_BASIC_INFO, response_data, CACHE_TIMEOUT_SECONDS)
        return Response(response_data)


class AvailabilitySlotViewSet(viewsets.ModelViewSet):
    queryset = AvailabilitySlot.objects.all()
    serializer_class = AvailabilitySlotSerializer

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [permissions.IsAuthenticated(), IsDoctor()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        queryset = AvailabilitySlot.objects.all()
        doctor_id = self.request.query_params.get('doctor', None)
        is_booked = self.request.query_params.get('is_booked', None)

        if doctor_id is not None:
            queryset = queryset.filter(doctor_id=doctor_id)
        elif self.request.user.is_authenticated and getattr(self.request.user, 'role', None) == 'DOCTOR':
            try:
                queryset = queryset.filter(doctor=self.request.user.doctor_profile)
            except AttributeError:
                queryset = queryset.none()

        if is_booked is not None:
            is_booked_bool = is_booked.lower() in ['true', '1']
            queryset = queryset.filter(is_booked=is_booked_bool)
            
        return queryset

    def perform_create(self, serializer):
        # Auto-associate slot with current logged-in doctor profile
        doctor_profile = self.request.user.doctor_profile
        serializer.save(doctor=doctor_profile)
