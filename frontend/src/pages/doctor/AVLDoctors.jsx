import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import API from '../../api/client';

export default function AVLDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    API.get('/doctors/profiles/all/')
      .then(r => setDoctors(r.data.results ?? r.data))
      .catch(() => setError('Unable to load doctor list.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1>AVL Doctors</h1>
        <p>Browse all available doctors and contact details from the portal.</p>
      </div>

      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">Available Doctors</span>
        </div>

        {loading ? (
          <div className="loading-wrap"><div className="spinner" /></div>
        ) : error ? (
          <div className="empty-state"><p>{error}</p></div>
        ) : doctors.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🩺</div>
            <p>No doctor listings found.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Specialization</th>
                  <th>Available</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map(doc => (
                  <tr key={doc.id}>
                    <td>🩺 {doc.full_name || `Doctor #${doc.id}`}</td>
                    <td>{doc.phone_number || 'N/A'}</td>
                    <td>{doc.specialization}</td>
                    <td>{doc.is_available ? 'Yes' : 'No'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
