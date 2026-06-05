from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from django.contrib.auth import get_user_model
from django.core.cache import cache
from doctor.models import DoctorProfile, AvailabilitySlot
from patient.models import PatientProfile, Appointment

User = get_user_model()

class HMSTests(APITestCase):
    def setUp(self):
        # Clear rate-limit cache between tests to ensure test isolation
        cache.clear()
        # Create users
        self.doctor_user = User.objects.create_user(
            username='doctor1',
            password='password123',
            email='doc1@example.com',
            role=User.Role.DOCTOR
        )
        self.patient_user = User.objects.create_user(
            username='patient1',
            password='password123',
            email='pat1@example.com',
            role=User.Role.PATIENT
        )
        
        # Create doctor profile
        self.doctor_profile = DoctorProfile.objects.create(
            user=self.doctor_user,
            specialization='Cardiology',
            license_number='DOC12345',
            consultation_fee=150.00,
            experience_years=8
        )
        
        # Create availability slot
        self.slot = AvailabilitySlot.objects.create(
            doctor=self.doctor_profile,
            date='2026-06-01',
            start_time='09:00:00',
            end_time='09:30:00'
        )

    def test_jwt_login(self):
        url = reverse('token_obtain_pair')
        data = {
            'username': 'doctor1',
            'password': 'password123'
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)

    def test_patient_registration_and_profile(self):
        # Register new patient user
        register_url = reverse('register')
        data = {
            'username': 'newpatient',
            'password': 'patientpass123',
            'email': 'newpat@example.com',
            'first_name': 'John',
            'last_name': 'Doe',
            'phone_number': '1234567890',
            'role': User.Role.PATIENT
        }
        response = self.client.post(register_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Login and obtain JWT token
        login_url = reverse('token_obtain_pair')
        login_response = self.client.post(login_url, {
            'username': 'newpatient',
            'password': 'patientpass123'
        }, format='json')
        self.assertEqual(login_response.status_code, status.HTTP_200_OK)
        token = login_response.data['access']
        self.client.credentials(HTTP_AUTHORIZATION='Bearer ' + token)
        
        # Access profile - should return 200 and custom user details
        profile_url = reverse('user_profile')
        profile_response = self.client.get(profile_url)
        self.assertEqual(profile_response.status_code, status.HTTP_200_OK)
        
        # Create patient profile
        profile_create_url = reverse('patient-profile-list')
        profile_data = {
            'date_of_birth': '1995-05-15',
            'gender': 'MALE',
            'blood_group': 'O+',
            'address': '123 Main St',
            'emergency_contact_name': 'Jane Doe',
            'emergency_contact_phone': '0987654321'
        }
        profile_create_response = self.client.post(profile_create_url, profile_data, format='json')
        self.assertEqual(profile_create_response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(profile_create_response.data['blood_group'], 'O+')

    def test_appointment_booking_flow(self):
        # Login and get JWT token for patient1
        login_url = reverse('token_obtain_pair')
        login_response = self.client.post(login_url, {
            'username': 'patient1',
            'password': 'password123'
        }, format='json')
        self.assertEqual(login_response.status_code, status.HTTP_200_OK)
        token = login_response.data['access']
        self.client.credentials(HTTP_AUTHORIZATION='Bearer ' + token)
        
        # Create Patient Profile first
        PatientProfile.objects.create(
            user=self.patient_user,
            date_of_birth='1990-01-01',
            gender='MALE',
            blood_group='A+',
            address='Test Address',
            emergency_contact_name='Emergency Name',
            emergency_contact_phone='1112223333'
        )
        
        # Book Appointment
        booking_url = reverse('appointment-list')
        booking_data = {
            'doctor': self.doctor_profile.id,
            'slot': self.slot.id,
            'reason': 'Regular checkup'
        }
        
        response = self.client.post(booking_url, booking_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Verify slot is marked as booked
        self.slot.refresh_from_db()
        self.assertTrue(self.slot.is_booked)
        
        # Attempting to book the same slot again should fail
        response_dup = self.client.post(booking_url, booking_data, format='json')
        self.assertEqual(response_dup.status_code, status.HTTP_400_BAD_REQUEST)

    def test_rate_limiting(self):
        url = reverse('token_obtain_pair')
        data = {
            'username': 'doctor1',
            'password': 'password123'
        }
        
        # Perform 5 requests (should succeed/fail based on credentials, but not throttled)
        for i in range(5):
            response = self.client.post(url, data, format='json')
            self.assertEqual(response.status_code, status.HTTP_200_OK)
            
        # 6th request must trigger the rate limit (HTTP 429 Too Many Requests)
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_429_TOO_MANY_REQUESTS)
        self.assertIn("Too Many Requests", response.content.decode())

