# Celery Walkthrough for HMS Project

This walkthrough summarizes the Celery / Celery Beat implementation added to the Hospital Management System.

## Overview

The goal was to move appointment confirmation and reminder delivery out of the API request path and into background execution using Celery.

### What was added

- `hms/celery.py` — Celery application configuration
- `hms/__init__.py` — import to ensure Celery is loaded with Django
- `hms/settings.py` — Redis broker/result backend and Beat scheduler configuration
- `patient/serializers.py` — enqueue confirmation task after appointment save
- `patient/tasks.py` — task definitions for confirmation and reminders
- `requirements.txt` — added `celery` dependency

## File-by-file walkthrough

### `hms/celery.py`

This file configures the Celery application for the Django project.

Key points:

- `os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'hms.settings')`
  - Ensures Celery loads the same settings as Django.
- `app = Celery('hms')`
  - Creates the Celery app instance.
- `app.config_from_object('django.conf:settings', namespace='CELERY')`
  - Loads Celery configuration from Django settings using the `CELERY_` prefix.
- `app.autodiscover_tasks()`
  - Automatically discovers tasks in installed apps such as `patient.tasks`.

### `hms/__init__.py`

This file now exposes the Celery app:

```python
from .celery import app as celery_app

__all__ = ('celery_app',)
```

This is the standard Django + Celery pattern so that commands like `celery -A hms worker` work correctly.

### `hms/settings.py`

New Celery configuration values:

- `CELERY_BROKER_URL = 'redis://127.0.0.1:6379/0'`
  - Redis is the broker: it accepts and stores tasks until a worker executes them.
- `CELERY_RESULT_BACKEND = 'redis://127.0.0.1:6379/2'`
  - Optional result backend for task status/results. Useful for debugging.
- `CELERY_ACCEPT_CONTENT`, `CELERY_TASK_SERIALIZER`, `CELERY_RESULT_SERIALIZER`
  - JSON serialization ensures compatibility and readability.
- `CELERY_TIMEZONE = 'UTC'`
  - Ensures scheduled tasks use a consistent timezone.
- `CELERY_BEAT_SCHEDULE`
  - Registers the periodic task `patient.tasks.send_appointment_reminders` to run every 60 seconds.

### `patient/serializers.py`

The appointment serializer now enqueues the confirmation task after the appointment is saved:

```python
send_appointment_confirmation.delay(appointment.id)
```

This means:

1. Django saves the appointment record.
2. The API request returns immediately.
3. Redis receives the task message.
4. A Celery worker later executes the task in the background.

This is much better than doing email simulation inside the request because the request does not have to wait for background processing.

### `patient/tasks.py`

This file contains the actual Celery tasks.

#### `send_appointment_confirmation`

- Receives `appointment_id`.
- Fetches appointment details with `Appointment.objects.select_related(...)`.
- Prints log lines to simulate detailed task execution and email sending.
- Includes comments describing each step.

Example logs:

```text
[CELERY TASK STARTED]
Appointment ID: 5
Patient: John Doe
Doctor: Dr. Smith
Slot: ...
Sending confirmation...
Confirmation sent successfully for appointment 5
[CELERY TASK COMPLETED]
```

#### `send_appointment_reminders`

- This is the Beat-triggered periodic task.
- Runs every minute.
- Checks appointments scheduled within the next 24 hours.
- Enqueues `send_appointment_reminder.delay(appointment.id)` for each upcoming appointment.
- Prints Beat execution logs.

Example logs:

```text
[BEAT TRIGGERED]
Checking upcoming appointments...
Appointment ID: 10
Creating reminder task...
[BEAT COMPLETED] Scheduled 1 reminder tasks.
```

#### `send_appointment_reminder`

- Receives `appointment_id`.
- Fetches appointment details.
- Simulates reminder email sending with print statements.
- Prints reminder completion logs.

Example logs:

```text
[REMINDER TASK STARTED]
Appointment ID: 10
Patient: John Doe
Doctor: Dr. Smith
Appointment Time: ...
Sending reminder...
Reminder sent to patient for appointment 10
[REMINDER TASK COMPLETED]
```

## Internals and learning points

### What Redis is doing

Redis acts as the broker for Celery. When Django enqueues a task with `.delay()`, Celery sends a message to Redis. Redis holds that task message until a worker retrieves and executes it.

### What Celery Worker is doing

A Celery worker is a separate process that continuously polls Redis for tasks. When a message arrives, the worker deserializes it and executes the matching task function.

### What Celery Beat is doing

Celery Beat is the scheduler. It runs on a schedule and pushes periodic tasks into Redis. In this project, Beat pushes `send_appointment_reminders` every minute.

### What happens when a task is delayed

When a task is delayed with `.delay()`:

1. The API view or serializer returns immediately.
2. The task message is sent to Redis.
3. A worker later picks up the task and runs it.
4. The task can be retried or executed independently of the web request.

### Why this is better than inside the API view

- Faster API responses
- Background execution isolates slow or failure-prone work
- Better scalability: web server and worker can scale separately
- Periodic work becomes easy with Beat
- Improved fault tolerance and user experience

## How to run everything

### 1. Run Redis

```powershell
redis-server
```

or via Docker:

```powershell
docker run -p 6379:6379 redis:7
```

### 2. Run Django

```powershell
cd c:\Users\User\OneDrive\Desktop\HMS
.\.venv\Scripts\Activate.ps1
python manage.py runserver
```

### 3. Run Celery worker

```powershell
celery -A hms worker --loglevel=info
```

### 4. Run Celery Beat

```powershell
celery -A hms beat --loglevel=info
```

## Expected process flow

### Appointment confirmation flow

1. Patient creates an appointment.
2. The serializer saves the appointment and marks the slot booked.
3. `send_appointment_confirmation.delay(appointment.id)` is called.
4. Redis stores the task.
5. Worker pulls the task and executes the confirmation logic.

### Appointment reminder flow

1. Celery Beat triggers `send_appointment_reminders` every minute.
2. That task checks upcoming appointments in the next 24 hours.
3. It enqueues individual reminder tasks.
4. The worker executes each reminder task.

## Notes

- This implementation uses print statements for learning. In production, replace prints with a real email backend and monitoring.
- The periodic schedule is intentionally every minute for demonstration and learning.
