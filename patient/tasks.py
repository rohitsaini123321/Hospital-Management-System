from __future__ import annotations
import datetime
from celery import shared_task
from django.utils import timezone
from .models import Appointment

# Redis is the queue broker: it receives the task message from the Django app
# and stores it until a Celery worker retrieves it for execution.
#
# Celery Worker: a separate long-running process that pulls tasks from Redis and runs them.
# Celery Beat: a scheduler process that sends periodic task messages into Redis on a schedule.
#
# When a task is delayed with delay() or apply_async(), the API request returns immediately,
# and task execution happens later in the background. This keeps the API fast and prevents
# user requests from waiting for email sending or long-running work.
#
# This is better than executing everything inside the API view because:
# - The request-response cycle stays quick
# - Failures in background processing do not directly break the API response
# - The worker can retry, rate limit, and scale separately from web traffic
# - Scheduled reminders can run independently from incoming user requests


@shared_task(bind=True)
def send_appointment_confirmation(self, appointment_id: int) -> None:
    """Celery task for appointment confirmation.

    This task is triggered after the appointment is saved.
    It fetches the appointment details and prints simulated email logs.
    """
    print('[CELERY TASK STARTED]')
    print(f'Appointment ID: {appointment_id}')

    try:
        appointment = Appointment.objects.select_related('patient__user', 'doctor__user', 'slot').get(pk=appointment_id)
    except Appointment.DoesNotExist:
        print('Appointment not found. Skipping confirmation.')
        print('[CELERY TASK COMPLETED]')
        return

    patient_name = appointment.patient.user.get_full_name() or appointment.patient.user.username
    doctor_name = appointment.doctor.user.get_full_name() or appointment.doctor.user.username

    print(f'Patient: {patient_name}')
    print(f'Doctor: {doctor_name}')
    print(f'Slot: {appointment.slot}')
    print('Sending confirmation...')

    # Simulate sending an email; replace with a real email backend in production.
    print(f'Confirmation sent successfully for appointment {appointment.id}')
    print('[CELERY TASK COMPLETED]')


@shared_task(bind=True)
def send_appointment_reminder(self, appointment_id: int) -> None:
    """Worker task that sends a reminder for a single appointment."""
    print('[REMINDER TASK STARTED]')
    print(f'Appointment ID: {appointment_id}')

    try:
        appointment = Appointment.objects.select_related('patient__user', 'doctor__user', 'slot').get(pk=appointment_id)
    except Appointment.DoesNotExist:
        print('Appointment not found. Cannot send reminder.')
        print('[REMINDER TASK COMPLETED]')
        return

    patient_name = appointment.patient.user.get_full_name() or appointment.patient.user.username
    doctor_name = appointment.doctor.user.get_full_name() or appointment.doctor.user.username
    appointment_time = datetime.datetime.combine(appointment.slot.date, appointment.slot.start_time)

    print(f'Patient: {patient_name}')
    print(f'Doctor: {doctor_name}')
    print(f'Appointment Time: {appointment_time}')
    print('Sending reminder...')

    # Simulate sending reminder email.
    print(f'Reminder sent to patient for appointment {appointment.id}')
    print('[REMINDER TASK COMPLETED]')


@shared_task(bind=True)
def send_appointment_reminders(self) -> None:
    """Periodic Celery Beat task that checks upcoming appointments and creates reminder tasks."""
    print('[BEAT TRIGGERED]')
    print('Checking upcoming appointments...')

    now = timezone.localtime()
    window_end = now + datetime.timedelta(hours=24)

    upcoming_appointments = Appointment.objects.select_related('slot').filter(
        status=Appointment.StatusChoices.SCHEDULED,
        slot__date__gte=now.date(),
        slot__date__lte=window_end.date(),
    )

    reminder_count = 0

    for appointment in upcoming_appointments:
        appointment_datetime = datetime.datetime.combine(appointment.slot.date, appointment.slot.start_time)
        if timezone.is_naive(appointment_datetime):
            appointment_datetime = timezone.make_aware(appointment_datetime, timezone.get_current_timezone())

        if now <= appointment_datetime <= window_end:
            print(f'Appointment ID: {appointment.id}')
            print('Creating reminder task...')
            send_appointment_reminder.delay(appointment.id)
            reminder_count += 1

    print(f'[BEAT COMPLETED] Scheduled {reminder_count} reminder tasks.')
