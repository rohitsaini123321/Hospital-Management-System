import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import API from '../../api/client';

export default function DoctorAvailability() {
  const [slots, setSlots] = useState([]);
  const [form, setForm] = useState({ date: '', start_time: '', end_time: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSlots();
  }, []);

  const fetchSlots = () => {
    setLoading(true);
    API.get('/doctors/slots/?is_booked=false')
      .then(r => setSlots(r.data.results ?? r.data))
      .catch(() => setSlots([]))
      .finally(() => setLoading(false));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    API.post('/doctors/slots/', form)
      .then(() => {
        setSuccess('Slot created successfully!');
        setForm({ date: '', start_time: '', end_time: '' });
        fetchSlots();
      })
      .catch(err => {
        setError(err.response?.data?.non_field_errors?.[0] || 'Error creating slot. Slots must be unique.');
      });
  };

  const handleDelete = (id) => {
    if (!confirm('Are you sure you want to delete this slot?')) return;
    API.delete(`/doctors/slots/${id}/`)
      .then(() => {
        setSuccess('Slot deleted successfully!');
        fetchSlots();
      })
      .catch(() => setError('Error deleting slot.'));
  };

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1>Availability Slots</h1>
        <p>Set and manage your consultation hours so patients can book appointments with you</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 24 }}>
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Add Availability Slot</span>
          </div>
          <div className="panel-body">
            {error && <div className="badge badge-red" style={{ display: 'block', marginBottom: 12, padding: 8 }}>{error}</div>}
            {success && <div className="badge badge-green" style={{ display: 'block', marginBottom: 12, padding: 8 }}>{success}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={form.date}
                  onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label>Start Time</label>
                <input
                  type="time"
                  className="form-control"
                  value={form.start_time}
                  onChange={e => setForm(f => ({ ...f, start_time: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label>End Time</label>
                <input
                  type="time"
                  className="form-control"
                  value={form.end_time}
                  onChange={e => setForm(f => ({ ...f, end_time: e.target.value }))}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                Create Slot
              </button>
            </form>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Active Availability Slots</span>
          </div>
          {loading ? (
            <div className="loading-wrap"><div className="spinner" /></div>
          ) : slots.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🕐</div>
              <p>No availability slots set. Add one on the left!</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time Slot</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {slots.map(s => (
                  <tr key={s.id}>
                    <td>📅 {s.date}</td>
                    <td>{s.start_time.slice(0, 5)} - {s.end_time.slice(0, 5)}</td>
                    <td>
                      {s.is_booked ? (
                        <span className="badge badge-red">Booked</span>
                      ) : (
                        <span className="badge badge-green">Available</span>
                      )}
                    </td>
                    <td>
                      {!s.is_booked && (
                        <button
                          onClick={() => handleDelete(s.id)}
                          className="btn btn-ghost"
                          style={{ padding: '4px 8px', fontSize: 11, color: 'var(--patient)' }}
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
