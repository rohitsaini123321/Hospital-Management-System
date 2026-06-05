import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import API from '../../api/client';

export default function PatientRecords() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/patients/records/')
      .then(r => setRecords(r.data.results ?? r.data))
      .catch(() => setRecords([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout>
      <div className="page-header" style={{ '--accent': 'var(--patient)' }}>
        <h1>Medical History Records</h1>
        <p>Official medical records, active diagnoses, and prescriptions written by your attending doctors</p>
      </div>

      {loading ? (
        <div className="loading-wrap"><div className="spinner" /></div>
      ) : records.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <p>No medical records found on your profile yet.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {records.map(rec => (
            <div className="panel" key={rec.id} style={{ borderLeft: '4px solid var(--patient)' }}>
              <div className="panel-header">
                <div>
                  <span className="panel-title" style={{ fontSize: 16 }}>📋 Record ID #{rec.id}</span>
                  <span style={{ marginLeft: 12, fontSize: 13, color: 'var(--text-muted)' }}>
                    Written on {new Date(rec.created_at).toLocaleDateString()}
                  </span>
                </div>
                <span className="badge badge-purple">Attending: Dr. {rec.doctor_name || `Doctor #${rec.doctor}`}</span>
              </div>
              <div className="panel-body" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                <div>
                  <h3 style={{ fontSize: 14, color: 'var(--patient)', marginBottom: 6 }}>🩺 Diagnosis</h3>
                  <p style={{ background: 'var(--surface2)', padding: 12, borderRadius: 8, fontSize: 13.5 }}>{rec.diagnosis}</p>

                  <h3 style={{ fontSize: 14, color: 'var(--patient)', marginTop: 16, marginBottom: 6 }}>📑 Treatment Plan</h3>
                  <p style={{ background: 'var(--surface2)', padding: 12, borderRadius: 8, fontSize: 13.5 }}>{rec.treatment_plan || 'No plan specified.'}</p>
                </div>
                <div>
                  <h3 style={{ fontSize: 14, color: 'var(--patient)', marginBottom: 6 }}>💊 Prescription Details</h3>
                  <p style={{ background: 'var(--surface2)', padding: 12, borderRadius: 8, fontSize: 13.5, whiteSpace: 'pre-line' }}>{rec.prescription}</p>

                  <h3 style={{ fontSize: 14, color: 'var(--patient)', marginTop: 16, marginBottom: 6 }}>📝 Consulting Notes</h3>
                  <p style={{ background: 'var(--surface2)', padding: 12, borderRadius: 8, fontSize: 13.5 }}>{rec.notes || 'No additional notes.'}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
