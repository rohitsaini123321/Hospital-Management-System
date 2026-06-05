from django.conf import settings
from django.core.cache import cache
from django.db import models
from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

CACHE_KEY_DOCTOR_BASIC_INFO = 'doctor_basic_info_list'

class DoctorProfile(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='doctor_profile'
    )
    specialization = models.CharField(max_length=100)
    license_number = models.CharField(max_length=50, unique=True)
    consultation_fee = models.DecimalField(max_digits=10, decimal_places=2)
    experience_years = models.PositiveIntegerField()
    bio = models.TextField(blank=True, null=True)
    is_available = models.BooleanField(default=True)

    def __str__(self):
        return f"Dr. {self.user.get_full_name() or self.user.username} - {self.specialization}"


class AvailabilitySlot(models.Model):
    doctor = models.ForeignKey(
        DoctorProfile,
        on_delete=models.CASCADE,
        related_name='availability_slots'
    )
    date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField()
    is_booked = models.BooleanField(default=False)

    class Meta:
        unique_together = ('doctor', 'date', 'start_time', 'end_time')

    def __str__(self):
        return f"{self.doctor} - {self.date} ({self.start_time} - {self.end_time})"


@receiver(post_save, sender=DoctorProfile)
def clear_doctor_basic_info_cache_on_save(sender, instance, **kwargs):
    """Invalidate the doctor basic info cache when a profile is created or updated."""
    cache.delete(CACHE_KEY_DOCTOR_BASIC_INFO)
    print('CACHE INVALIDATED: doctor_basic_info_list (post_save)')


@receiver(post_delete, sender=DoctorProfile)
def clear_doctor_basic_info_cache_on_delete(sender, instance, **kwargs):
    """Invalidate the doctor basic info cache when a profile is deleted."""
    cache.delete(CACHE_KEY_DOCTOR_BASIC_INFO)
    print('CACHE INVALIDATED: doctor_basic_info_list (post_delete)')
