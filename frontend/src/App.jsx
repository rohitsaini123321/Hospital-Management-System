import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import RoleRoute from './routes/RoleRoute';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import DoctorAppointments from './pages/doctor/DoctorAppointments';
import DoctorPatients from './pages/doctor/DoctorPatients';
import DoctorAvailability from './pages/doctor/DoctorAvailability';
import DoctorRecords from './pages/doctor/DoctorRecords';
import AVLDoctors from './pages/doctor/AVLDoctors';

import StaffDashboard from './pages/staff/StaffDashboard';
import StaffAppointments from './pages/staff/StaffAppointments';
import StaffPatients from './pages/staff/StaffPatients';

import PatientDashboard from './pages/patient/PatientDashboard';
import PatientAppointments from './pages/patient/PatientAppointments';
import PatientBooking from './pages/patient/PatientBooking';
import PatientRecords from './pages/patient/PatientRecords';

import AdminDashboard from './pages/admin/AdminDashboard';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Doctor Routes */}
          <Route path="/doctor/dashboard" element={
            <ProtectedRoute>
              <RoleRoute allowedRole="DOCTOR">
                <DoctorDashboard />
              </RoleRoute>
            </ProtectedRoute>
          } />
          <Route path="/doctor/appointments" element={
            <ProtectedRoute>
              <RoleRoute allowedRole="DOCTOR">
                <DoctorAppointments />
              </RoleRoute>
            </ProtectedRoute>
          } />
          <Route path="/doctor/patients" element={
            <ProtectedRoute>
              <RoleRoute allowedRole="DOCTOR">
                <DoctorPatients />
              </RoleRoute>
            </ProtectedRoute>
          } />
          <Route path="/doctor/availability" element={
            <ProtectedRoute>
              <RoleRoute allowedRole="DOCTOR">
                <DoctorAvailability />
              </RoleRoute>
            </ProtectedRoute>
          } />
          <Route path="/doctor/records" element={
            <ProtectedRoute>
              <RoleRoute allowedRole="DOCTOR">
                <DoctorRecords />
              </RoleRoute>
            </ProtectedRoute>
          } />
          <Route path="/doctor/avl-doctors" element={
            <ProtectedRoute>
              <RoleRoute allowedRole="DOCTOR">
                <AVLDoctors />
              </RoleRoute>
            </ProtectedRoute>
          } />

          {/* Staff Routes */}
          <Route path="/staff/dashboard" element={
            <ProtectedRoute>
              <RoleRoute allowedRole="STAFF">
                <StaffDashboard />
              </RoleRoute>
            </ProtectedRoute>
          } />
          <Route path="/staff/appointments" element={
            <ProtectedRoute>
              <RoleRoute allowedRole="STAFF">
                <StaffAppointments />
              </RoleRoute>
            </ProtectedRoute>
          } />
          <Route path="/staff/patients" element={
            <ProtectedRoute>
              <RoleRoute allowedRole="STAFF">
                <StaffPatients />
              </RoleRoute>
            </ProtectedRoute>
          } />

          {/* Patient Routes */}
          <Route path="/patient/dashboard" element={
            <ProtectedRoute>
              <RoleRoute allowedRole="PATIENT">
                <PatientDashboard />
              </RoleRoute>
            </ProtectedRoute>
          } />
          <Route path="/patient/appointments" element={
            <ProtectedRoute>
              <RoleRoute allowedRole="PATIENT">
                <PatientAppointments />
              </RoleRoute>
            </ProtectedRoute>
          } />
          <Route path="/patient/booking" element={
            <ProtectedRoute>
              <RoleRoute allowedRole="PATIENT">
                <PatientBooking />
              </RoleRoute>
            </ProtectedRoute>
          } />
          <Route path="/patient/records" element={
            <ProtectedRoute>
              <RoleRoute allowedRole="PATIENT">
                <PatientRecords />
              </RoleRoute>
            </ProtectedRoute>
          } />

          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={
            <ProtectedRoute>
              <RoleRoute allowedRole="ADMIN">
                <AdminDashboard />
              </RoleRoute>
            </ProtectedRoute>
          } />

          {/* Redirect to login as default fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
