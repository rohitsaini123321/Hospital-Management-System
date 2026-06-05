import { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import API from '../../api/client';

export default function DoctorRecords() {
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [form, setForm] = useState({ patient: '', appointment: '', diagnosis: '', prescription: '', treatment_plan: '', notes: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get('/patients/profiles/'),
      API.get('/patients/appointments/'),
    ]).then(([patientRes, appointmentRes]) => {
      setPatients(patientRes.data.results ?? patientRes.data);
      setAppointments(appointmentRes.data.results ?? appointmentRes.data);
    }).catch(() => {
      setPatients([]);
      setAppointments([]);
    }).finally(() => setLoading(false));
  }, []);

  const filteredAppointments = useMemo(() => {
    if (!form.patient) return appointments;
    return appointments.filter(a => a.patient === Number(form.patient));
  }, [appointments, form.patient]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await API.post('/patients/records/', {
        patient: form.patient,
        appointment: form.appointment || null,
        diagnosis: form.diagnosis,
        prescription: form.prescription,
        treatment_plan: form.treatment_plan,
        notes: form.notes,
      });
      setSuccess('Medical record created successfully.');
      setForm({ patient: '', appointment: '', diagnosis: '', prescription: '', treatment_plan: '', notes: '' });
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create the record.');
    }
  };

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1>Write Medical Record</h1>
        <p>Create a new patient record for diagnosis, prescription, and follow-up.</p>
      </div>

      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">New Medical Record</span>
        </div>
        <div className="panel-body">
          {error && <div className="badge badge-red" style={{ marginBottom: 12 }}>{error}</div>}
          {success && <div className="badge badge-green" style={{ marginBottom: 12 }}>{success}</div>}

          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 16 }}>
            <div className="form-group">
              <label>Patient</label>
              <select
                className="form-control"
                value={form.patient}
                onChange={e => setForm(f => ({ ...f, patient: e.target.value, appointment: '' }))}
                required
              >
                <option value="">Select a patient</option>
                {patients.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.user?.first_name} {p.user?.last_name || ''} ({p.user?.username})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Related Appointment (optional)</label>
              <select
                className="form-control"
                value={form.appointment}
                onChange={e => setForm(f => ({ ...f, appointment: e.target.value }))}
              >
                <option value="">No appointment</option>
                {filteredAppointments.map(appt => (
                  <option key={appt.id} value={appt.id}>
                    #{appt.id} — {appt.patient_details?.user?.first_name} {appt.patient_details?.user?.last_name || ''} on {appt.slot?.date}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Diagnosis</label>
              <textarea
                rows={4}
                className="form-control"
                value={form.diagnosis}
                onChange={e => setForm(f => ({ ...f, diagnosis: e.target.value }))}
                required
              />
            </div>

            <div className="form-group">
              <label>Prescription</label>
              <textarea
                rows={4}
                className="form-control"
                value={form.prescription}
                onChange={e => setForm(f => ({ ...f, prescription: e.target.value }))}
                required
              />
            </div>

            <div className="form-group">
              <label>Treatment Plan</label>
              <textarea
                rows={3}
                className="form-control"
                value={form.treatment_plan}
                onChange={e => setForm(f => ({ ...f, treatment_plan: e.target.value }))}
              />
            </div>

            <div className="form-group">
              <label>Notes</label>
              <textarea
                rows={3}
                className="form-control"
                value={form.notes}
                onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving record…' : 'Create Medical Record'}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
