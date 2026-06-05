import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import StatsCard from '../../components/StatsCard';
import API from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function PatientDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get('/patients/appointments/').catch(() => ({ data: [] })),
      API.get('/patients/records/').catch(() => ({ data: [] }))
    ]).then(([apptRes, recordRes]) => {
      setAppointments(apptRes.data.results ?? apptRes.data);
      setRecords(recordRes.data.results ?? recordRes.data);
    }).finally(() => setLoading(false));
  }, []);

  const upcoming = appointments.filter(a => a.status === 'SCHEDULED');
  const pastCount = appointments.filter(a => a.status === 'COMPLETED').length;

  return (
    <DashboardLayout>
      <div className="page-header" style={{ '--accent': 'var(--patient)' }}>
        <h1>Welcome back, {user?.firstName || user?.username} ❤️</h1>
        <p>Manage your health profile, schedule appointments, and review medical history</p>
      </div>

      <div className="quick-actions" style={{ '--accent': 'var(--patient)' }}>
        <div className="quick-action-card" onClick={() => navigate('/patient/booking')}>
          <span className="quick-action-icon">➕</span>
          <div>
            <div className="quick-action-label">Schedule Appointment</div>
            <div className="quick-action-sub">Book slot with a doctor</div>
          </div>
        </div>
        <div className="quick-action-card" onClick={() => navigate('/patient/records')}>
          <span className="quick-action-icon">📋</span>
          <div>
            <div className="quick-action-label">Medical Records</div>
            <div className="quick-action-sub">View diagnoses & prescriptions</div>
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <StatsCard icon="📅" value={upcoming.length} label="Upcoming Visits" color="var(--patient)" />
        <StatsCard icon="✅" value={pastCount} label="Completed Visits" color="#3fb950" />
        <StatsCard icon="📋" value={records.length} label="Medical Records" color="#58a6ff" />
      </div>

      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">🗓️ Upcoming Appointments</span>
        </div>
        {loading ? (
          <div className="loading-wrap"><div className="spinner" /></div>
        ) : upcoming.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🗓️</div>
            <p>You have no upcoming consultations scheduled.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Appointment</th>
                <th>Doctor</th>
                <th>Specialization</th>
                <th>Date</th>
                <th>Time Slot</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {upcoming.map(a => (
                <tr key={a.id}>
                  <td>Consultation #{a.id}</td>
                  <td>🩺 Dr. {a.doctor_details?.user?.first_name || `Doctor #${a.doctor}`}</td>
                  <td><span className="badge badge-purple">{a.doctor_details?.specialization || 'General'}</span></td>
                  <td>📅 {a.slot?.date}</td>
                  <td>{a.slot?.start_time?.slice(0, 5)} - {a.slot?.end_time?.slice(0, 5)}</td>
                  <td><span className="badge badge-blue">{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </DashboardLayout>
  );
}
