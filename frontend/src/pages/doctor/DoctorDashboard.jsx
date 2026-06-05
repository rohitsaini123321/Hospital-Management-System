import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import StatsCard from '../../components/StatsCard';
import API from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/patients/appointments/')
      .then(r => setAppointments(r.data.results ?? r.data))
      .catch(() => setAppointments([]))
      .finally(() => setLoading(false));
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const todayAppts  = appointments.filter(a => a.slot?.date === today);
  const scheduled   = appointments.filter(a => a.status === 'SCHEDULED').length;
  const completed   = appointments.filter(a => a.status === 'COMPLETED').length;

  const statusBadge = s => {
    const map = { SCHEDULED: 'badge-blue', COMPLETED: 'badge-green', CANCELLED: 'badge-red' };
    return <span className={`badge ${map[s] || 'badge-blue'}`}>{s}</span>;
  };

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1>Good {greeting()}, Dr. {user?.firstName || user?.username} 👋</h1>
        <p>Here's your overview for today, {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
      </div>

      <div className="stats-grid">
        <StatsCard icon="📅" value={todayAppts.length}  label="Today's Appointments" color="#58a6ff" />
        <StatsCard icon="✅" value={completed}           label="Completed"            color="#3fb950" />
        <StatsCard icon="⏳" value={scheduled}           label="Scheduled"            color="#e3b341" />
        <StatsCard icon="📊" value={appointments.length} label="Total Appointments"   color="#d2a8ff" />
      </div>

      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">📅 Today's Appointments</span>
          <span className="badge badge-blue">{todayAppts.length} scheduled</span>
        </div>
        {loading ? (
          <div className="loading-wrap"><div className="spinner" /></div>
        ) : todayAppts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🗓️</div>
            <p>No appointments scheduled for today</p>
          </div>
        ) : (
          <table>
            <thead><tr>
              <th>Patient</th><th>Time</th><th>Reason</th><th>Status</th>
            </tr></thead>
            <tbody>
              {todayAppts.map(a => (
                <tr key={a.id}>
                  <td>👤 {a.patient_name || `Patient #${a.patient}`}</td>
                  <td>{a.slot?.start_time?.slice(0,5)} – {a.slot?.end_time?.slice(0,5)}</td>
                  <td>{a.reason}</td>
                  <td>{statusBadge(a.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </DashboardLayout>
  );
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
