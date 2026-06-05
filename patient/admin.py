from django.contrib import admin
from .models import PatientProfile, Appointment, MedicalRecord

@admin.register(PatientProfile)
class PatientProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'date_of_birth', 'gender', 'blood_group', 'emergency_contact_name')
    search_fields = ('user__username', 'user__first_name', 'user__last_name', 'emergency_contact_name')
    list_filter = ('gender', 'blood_group')

@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = ('id', 'patient', 'doctor', 'slot', 'status', 'created_at')
    list_filter = ('status', 'created_at', 'doctor')
    search_fields = ('patient__user__username', 'doctor__user__username', 'reason')

@admin.register(MedicalRecord)
class MedicalRecordAdmin(admin.ModelAdmin):
    list_display = ('patient', 'doctor', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('patient__user__username', 'diagnosis', 'prescription')
