import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import API from '../../api/client';

export default function PatientBooking() {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    API.get('/doctors/profiles/')
      .then(r => setDoctors(r.data.results ?? r.data))
      .catch(() => setDoctors([]))
      .finally(() => setLoading(false));
  }, []);

  const handleSelectDoctor = (doc) => {
    setSelectedDoctor(doc);
    setSelectedSlot(null);
    setSlotsLoading(true);
    setError('');

    // Fetch this doctor's availability slots
    API.get(`/doctors/slots/?doctor=${doc.id}&is_booked=false`)
      .then(r => {
        const available = r.data.results ?? r.data;
        setSlots(available);
      })
      .catch(() => {
        setSlots([]);
        setError('Could not retrieve slots for this doctor.');
      })
      .finally(() => setSlotsLoading(false));
  };

  const handleBookAppointment = (e) => {
    e.preventDefault();
    if (!selectedSlot) {
      setError('Please choose a time slot.');
      return;
    }
    setError('');
    setSuccess('');

    API.post('/patients/appointments/', {
      doctor: selectedDoctor.id,
      slot: selectedSlot.id,
      reason,
    })
      .then(() => {
        setSuccess('Appointment booked successfully! Redirecting…');
        setTimeout(() => {
          navigate('/patient/appointments');
        }, 1500);
      })
      .catch(err => {
        setError(err.response?.data?.detail || 'Error booking appointment. The slot might have been taken.');
      });
  };

  return (
    <DashboardLayout>
      <div className="page-header" style={{ '--accent': 'var(--patient)' }}>
        <h1>Book an Appointment</h1>
        <p>Choose an expert and select a suitable time slot for your consultation</p>
      </div>

      {error && <div className="badge badge-red" style={{ display: 'block', marginBottom: 16, padding: 8 }}>{error}</div>}
      {success && <div className="badge badge-green" style={{ display: 'block', marginBottom: 16, padding: 8 }}>{success}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Step 1: Select Doctor */}
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">1. Select Medical Professional</span>
          </div>
          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {loading ? (
              <div className="loading-wrap"><div className="spinner" /></div>
            ) : doctors.length === 0 ? (
              <div className="empty-state"><p>No doctors currently registered.</p></div>
            ) : (
              doctors.map(d => {
                const docName = d.user?.first_name ? `Dr. ${d.user.first_name} ${d.user.last_name}` : d.user?.username;
                const isSelected = selectedDoctor?.id === d.id;
                return (
                  <div
                    key={d.id}
                    onClick={() => handleSelectDoctor(d)}
                    className="quick-action-card"
                    style={{
                      borderColor: isSelected ? 'var(--patient)' : 'var(--border)',
                      background: isSelected ? 'var(--patient-dim)' : 'var(--surface)',
                      cursor: 'pointer'
                    }}
                  >
                    <span className="quick-action-icon">🩺</span>
                    <div style={{ flex: 1 }}>
                      <div className="quick-action-label" style={{ color: isSelected ? 'var(--patient)' : 'var(--text)' }}>
                        {docName}
                      </div>
                      <div className="quick-action-sub">{d.specialization} · {d.experience_years} years exp</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Fee: ${d.consultation_fee}</div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Step 2: Select Slot & Reason */}
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">2. Choose Time & Reason</span>
          </div>
          <div className="panel-body">
            {!selectedDoctor ? (
              <div className="empty-state">
                <div className="empty-icon">👈</div>
                <p>Please select a doctor first.</p>
              </div>
            ) : slotsLoading ? (
              <div className="loading-wrap"><div className="spinner" /></div>
            ) : (
              <form onSubmit={handleBookAppointment}>
                <h3 style={{ fontSize: 14, marginBottom: 12 }}>Available Slots</h3>
                {slots.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 20 }}>
                    No slots are currently set as available for this doctor.
                  </p>
                ) : (
                  <div className="slot-grid" style={{ marginBottom: 20 }}>
                    {slots.map(s => {
                      const isSelected = selectedSlot?.id === s.id;
                      return (
                        <div
                          key={s.id}
                          className={`slot-chip ${isSelected ? 'active' : ''}`}
                          style={isSelected ? { borderColor: 'var(--patient)', color: 'var(--patient)', background: 'var(--patient-dim)' } : {}}
                          onClick={() => setSelectedSlot(s)}
                        >
                          📅 {s.date} <br />
                          {s.start_time.slice(0, 5)} - {s.end_time.slice(0, 5)}
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="form-group">
                  <label htmlFor="reason">Reason for Consultation</label>
                  <textarea
                    id="reason"
                    rows={4}
                    className="form-control"
                    placeholder="Briefly describe your symptoms or reason for booking..."
                    value={reason}
                    onChange={e => setReason(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: '100%', justifyContent: 'center', background: 'var(--patient)', color: '#000' }}
                  disabled={!selectedSlot}
                >
                  Confirm Appointment Booking
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
