from django.contrib.auth import get_user_model
from rest_framework import serializers
from .models import DoctorProfile, AvailabilitySlot
from core.serializers import UserSerializer

User = get_user_model()

class DoctorBasicInfoSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(source='user.get_full_name', read_only=True)
    phone_number = serializers.CharField(source='user.phone_number', read_only=True)

    class Meta:
        model = DoctorProfile
        fields = (
            'id', 'full_name', 'phone_number', 'specialization', 'is_available'
        )

class DoctorUserBasicInfoSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()
    phone_number = serializers.CharField(read_only=True)
    specialization = serializers.SerializerMethodField()
    is_available = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = (
            'id', 'full_name', 'phone_number', 'specialization', 'is_available'
        )

    def get_full_name(self, obj):
        return obj.get_full_name()

    def get_specialization(self, obj):
        profile = getattr(obj, 'doctor_profile', None)
        return profile.specialization if profile else ''

    def get_is_available(self, obj):
        profile = getattr(obj, 'doctor_profile', None)
        return profile.is_available if profile else True


class DoctorProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    user_id = serializers.IntegerField(write_only=True, required=False)

    class Meta:
        model = DoctorProfile
        fields = (
            'id', 'user', 'user_id', 'specialization', 'license_number', 
            'consultation_fee', 'experience_years', 'bio', 'is_available'
        )

    def create(self, validated_data):
        user_id = validated_data.pop('user_id', None)
        if user_id:
            validated_data['user_id'] = user_id
        else:
            # Fallback to current authenticated user
            request = self.context.get('request')
            if request and request.user:
                validated_data['user'] = request.user
        return super().create(validated_data)


class AvailabilitySlotSerializer(serializers.ModelSerializer):
    doctor_name = serializers.CharField(source='doctor.user.get_full_name', read_only=True)

    class Meta:
        model = AvailabilitySlot
        fields = ('id', 'doctor', 'doctor_name', 'date', 'start_time', 'end_time', 'is_booked')
        read_only_fields = ('is_booked',)
