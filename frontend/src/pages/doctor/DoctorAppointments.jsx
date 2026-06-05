import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import API from '../../api/client';

const STATUS_BADGE = { SCHEDULED:'badge-blue', COMPLETED:'badge-green', CANCELLED:'badge-red' };

export default function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/patients/appointments/')
      .then(r => setAppointments(r.data.results ?? r.data))
      .catch(() => setAppointments([]))
      .finally(() => setLoading(false));
  }, []);

  const visible = filter === 'ALL' ? appointments : appointments.filter(a => a.status === filter);

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1>Appointments</h1>
        <p>Manage all your patient appointments</p>
      </div>
      <div style={{ display:'flex', gap:8, marginBottom:20 }}>
        {['ALL','SCHEDULED','COMPLETED','CANCELLED'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`btn ${filter === s ? 'btn-primary' : 'btn-ghost'}`}>
            {s}
          </button>
        ))}
      </div>
      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">Appointment List</span>
          <span className="badge badge-blue">{visible.length} records</span>
        </div>
        {loading ? <div className="loading-wrap"><div className="spinner"/></div> :
          visible.length === 0 ? <div className="empty-state"><div className="empty-icon">📭</div><p>No appointments found</p></div> :
          <table>
            <thead><tr><th>#</th><th>Patient</th><th>Date</th><th>Time</th><th>Reason</th><th>Status</th></tr></thead>
            <tbody>
              {visible.map(a => (
                <tr key={a.id}>
                  <td>{a.id}</td>
                  <td>👤 {a.patient_details?.user?.first_name || a.patient_name || `Patient #${a.patient}`}</td>
                  <td>{a.slot?.date}</td>
                  <td>{a.slot?.start_time?.slice(0,5)}</td>
                  <td>{a.reason}</td>
                  <td><span className={`badge ${STATUS_BADGE[a.status]||'badge-blue'}`}>{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        }
      </div>
    </DashboardLayout>
  );
}
