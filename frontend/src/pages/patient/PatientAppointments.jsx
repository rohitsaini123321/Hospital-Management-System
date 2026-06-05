import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import API from '../../api/client';

export default function PatientAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/patients/appointments/')
      .then(r => setAppointments(r.data.results ?? r.data))
      .catch(() => setAppointments([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout>
      <div className="page-header" style={{ '--accent': 'var(--patient)' }}>
        <h1>My Consultations</h1>
        <p>Review current schedules and full medical booking history</p>
      </div>

      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">Consultation Log</span>
        </div>
        {loading ? (
          <div className="loading-wrap"><div className="spinner" /></div>
        ) : appointments.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📅</div>
            <p>You haven't booked any consultations yet.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Doctor</th>
                <th>Specialty</th>
                <th>Date</th>
                <th>Time Slot</th>
                <th>Reason</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map(a => (
                <tr key={a.id}>
                  <td>#{a.id}</td>
                  <td>🩺 Dr. {a.doctor_details?.user?.first_name || `Doctor #${a.doctor}`}</td>
                  <td><span className="badge badge-purple">{a.doctor_details?.specialization || 'General'}</span></td>
                  <td>📅 {a.slot?.date}</td>
                  <td>{a.slot?.start_time?.slice(0, 5)} - {a.slot?.end_time?.slice(0, 5)}</td>
                  <td>{a.reason}</td>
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
