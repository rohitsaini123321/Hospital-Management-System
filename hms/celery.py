from __future__ import annotations
import os
from celery import Celery

# Set default Django settings module for the Celery program.
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'hms.settings')

app = Celery('hms')

# Load task modules from all registered Django apps.
# When Celery starts, it imports any tasks defined inside tasks.py files.
app.config_from_object('django.conf:settings', namespace='CELERY')
app.autodiscover_tasks()

# Celery Beat schedule is loaded from Django settings via CELERY_BEAT_SCHEDULE.
# Redis is the message broker that stores tasks until a worker can execute them.
# Celery workers are separate processes that pull tasks from Redis and run them.
@app.task(bind=True)
def debug_task(self):
    print(f'Request: {self.request!r}')
