from rest_framework import serializers
from django.db import transaction
from .models import PatientProfile, Appointment, MedicalRecord
from .tasks import send_appointment_confirmation
from core.serializers import UserSerializer
from doctor.models import AvailabilitySlot
from doctor.serializers import DoctorProfileSerializer, AvailabilitySlotSerializer

class PatientProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    user_id = serializers.IntegerField(write_only=True, required=False)

    class Meta:
        model = PatientProfile
        fields = (
            'id', 'user', 'user_id', 'date_of_birth', 'gender', 
            'blood_group', 'address', 'emergency_contact_name', 'emergency_contact_phone'
        )

    def create(self, validated_data):
        user_id = validated_data.pop('user_id', None)
        if user_id:
            validated_data['user_id'] = user_id
        else:
            request = self.context.get('request')
            if request and request.user:
                validated_data['user'] = request.user
        return super().create(validated_data)


class AppointmentSerializer(serializers.ModelSerializer):
    patient_details = PatientProfileSerializer(source='patient', read_only=True)
    doctor_details = DoctorProfileSerializer(source='doctor', read_only=True)
    slot_details = AvailabilitySlotSerializer(source='slot', read_only=True)

    class Meta:
        model = Appointment
        fields = (
            'id', 'patient', 'patient_details', 'doctor', 'doctor_details', 
            'slot', 'slot_details', 'reason', 'status', 'created_at'
        )
        read_only_fields = ('patient', 'status')

    def validate(self, attrs):
        slot = attrs.get('slot')
        doctor = attrs.get('doctor')
        
        # Ensure slot matches doctor
        if slot.doctor != doctor:
            raise serializers.ValidationError("This availability slot does not belong to the selected doctor.")
            
        # Ensure slot is not already booked
        if slot.is_booked:
            raise serializers.ValidationError("This availability slot has already been booked.")
            
        return attrs

    def create(self, validated_data):
        request = self.context.get('request')
        # Retrieve the patient profile for the logged in user
        try:
            patient_profile = request.user.patient_profile
        except PatientProfile.DoesNotExist:
            raise serializers.ValidationError("The authenticated user does not have a Patient profile.")

        slot = validated_data['slot']
        
        with transaction.atomic():
            # Create the appointment in the database as part of one atomic transaction.
            appointment = Appointment.objects.create(patient=patient_profile, **validated_data)
            # Mark the selected slot as booked so it cannot be reused.
            slot.is_booked = True
            slot.save()

        # Enqueue the confirmation task outside the request-response cycle.
        # The API returns immediately and Redis stores the task for a worker to process later.
        send_appointment_confirmation.delay(appointment.id)
        return appointment


class MedicalRecordSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.user.get_full_name', read_only=True)
    doctor_name = serializers.CharField(source='doctor.user.get_full_name', read_only=True)

    class Meta:
        model = MedicalRecord
        fields = (
            'id', 'patient', 'patient_name', 'doctor', 'doctor_name', 
            'appointment', 'diagnosis', 'prescription', 'treatment_plan', 'notes', 'created_at'
        )
        read_only_fields = ('doctor',)

    def create(self, validated_data):
        request = self.context.get('request')
        try:
            doctor_profile = request.user.doctor_profile
        except AttributeError:
            raise serializers.ValidationError("Only users with a Doctor profile can create medical records.")
            
        validated_data['doctor'] = doctor_profile
        return super().create(validated_data)
