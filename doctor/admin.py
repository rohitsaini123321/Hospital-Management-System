from django.contrib import admin
from .models import DoctorProfile, AvailabilitySlot

@admin.register(DoctorProfile)
class DoctorProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'specialization', 'license_number', 'consultation_fee', 'experience_years', 'is_available')
    search_fields = ('user__username', 'user__first_name', 'user__last_name', 'specialization', 'license_number')
    list_filter = ('specialization', 'is_available')

@admin.register(AvailabilitySlot)
class AvailabilitySlotAdmin(admin.ModelAdmin):
    list_display = ('doctor', 'date', 'start_time', 'end_time', 'is_booked')
    list_filter = ('date', 'is_booked', 'doctor')
    date_hierarchy = 'date'
