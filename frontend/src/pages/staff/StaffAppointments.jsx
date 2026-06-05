import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import API from '../../api/client';

export default function StaffAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = () => {
    setLoading(true);
    API.get('/patients/appointments/')
      .then(r => setAppointments(r.data.results ?? r.data))
      .catch(() => setAppointments([]))
      .finally(() => setLoading(false));
  };

  const handleUpdateStatus = (id, status) => {
    API.patch(`/patients/appointments/${id}/`, { status })
      .then(() => {
        setSuccess(`Appointment #${id} successfully updated to ${status}.`);
        fetchAppointments();
      })
      .catch(() => {
        setError('Error updating appointment status.');
      });
  };

  const visible = filter === 'ALL' ? appointments : appointments.filter(a => a.status === filter);

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1>All Appointments</h1>
        <p>Administrative view of all patient consultations. Mark completed or cancel bookings.</p>
      </div>

      {error && <div className="badge badge-red" style={{ display: 'block', marginBottom: 12, padding: 8 }}>{error}</div>}
      {success && <div className="badge badge-green" style={{ display: 'block', marginBottom: 12, padding: 8 }}>{success}</div>}

      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {['ALL', 'SCHEDULED', 'COMPLETED', 'CANCELLED'].map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`btn ${filter === s ? 'btn-primary' : 'btn-ghost'}`}
            style={filter === s ? { background: 'var(--staff)', color: '#0d1117' } : {}}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">Hospital Consultations Log</span>
        </div>
        {loading ? (
          <div className="loading-wrap"><div className="spinner" /></div>
        ) : visible.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📅</div>
            <p>No appointments found in this category.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Date</th>
                <th>Time Slot</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map(a => (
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
                  <td>
                    {a.status === 'SCHEDULED' && (
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          onClick={() => handleUpdateStatus(a.id, 'COMPLETED')}
                          className="btn btn-primary"
                          style={{ background: 'var(--staff)', color: '#0d1117', padding: '4px 8px', fontSize: 11 }}
                        >
                          Complete
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(a.id, 'CANCELLED')}
                          className="btn btn-ghost"
                          style={{ padding: '4px 8px', fontSize: 11, color: 'var(--patient)' }}
                        >
                          Cancel
                        </button>
                      </div>
                    )}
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
