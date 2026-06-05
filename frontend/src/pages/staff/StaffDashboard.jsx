import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import StatsCard from '../../components/StatsCard';
import API from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function StaffDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [staffProfile, setStaffProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get('/patients/appointments/').catch(() => ({ data: [] })),
      API.get('/patients/profiles/').catch(() => ({ data: [] })),
      API.get('/staff/profiles/me/').catch(() => ({ data: null })),
    ]).then(([apptRes, patientRes, profileRes]) => {
      setAppointments(apptRes.data.results ?? apptRes.data);
      setPatients(patientRes.data.results ?? patientRes.data);
      setStaffProfile(profileRes.data || null);
    }).finally(() => setLoading(false));
  }, []);

  const scheduled = appointments.filter(a => a.status === 'SCHEDULED').length;
  const completed = appointments.filter(a => a.status === 'COMPLETED').length;
  const cancelled = appointments.filter(a => a.status === 'CANCELLED').length;

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1>Welcome, {user?.firstName || user?.username} 🏥</h1>
        <p>Hospital management overview and administrative dashboard</p>
      </div>

      <div className="stats-grid">
        <StatsCard icon="👥" value={patients.length} label="Registered Patients" color="#3fb950" />
        <StatsCard icon="⏳" value={scheduled} label="Scheduled Consultations" color="#58a6ff" />
        <StatsCard icon="✅" value={completed} label="Completed Consultations" color="#3fb950" />
        <StatsCard icon="❌" value={cancelled} label="Cancelled Bookings" color="#f78166" />
      </div>
      {staffProfile && (
        <div className="panel" style={{ marginTop: 24 }}>
          <div className="panel-header">
            <span className="panel-title">Staff Profile</span>
          </div>
          <div className="panel-body">
            <p><strong>Department:</strong> {staffProfile.department}</p>
            <p><strong>Role:</strong> {staffProfile.role}</p>
            <p><strong>Shift:</strong> {staffProfile.shift_start.slice(0,5)} - {staffProfile.shift_end.slice(0,5)}</p>
          </div>
        </div>
      )}

      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">📋 Upcoming Consultations Overview</span>
        </div>
        {loading ? (
          <div className="loading-wrap"><div className="spinner" /></div>
        ) : appointments.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📅</div>
            <p>No consultations registered yet.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Appt ID</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Date</th>
                <th>Time Slot</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {appointments.slice(0, 5).map(a => (
                <tr key={a.id}>
                  <td>#{a.id}</td>
                  <td>👤 {a.patient_details?.user?.first_name || `Patient #${a.patient}`}</td>
                  <td>🩺 Dr. {a.doctor_details?.user?.first_name || a.doctor_name || `Doctor #${a.doctor}`}</td>
                  <td>📅 {a.slot?.date}</td>
                  <td>{a.slot?.start_time?.slice(0, 5)} - {a.slot?.end_time?.slice(0, 5)}</td>
                  <td>
                    <span className={`badge ${a.status === 'SCHEDULED' ? 'badge-blue' : a.status === 'COMPLETED' ? 'badge-green' : 'badge-red'}`}>
                      {a.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </DashboardLayout>
  );
}
