import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import API from '../../api/client';

export default function StaffPatients() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch]     = useState('');
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    API.get('/patients/')
      .then(r => setPatients(r.data.results ?? r.data))
      .catch(() => setPatients([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = patients.filter(p => {
    const name = `${p.user?.first_name} ${p.user?.last_name} ${p.user?.username}`.toLowerCase();
    return name.includes(search.toLowerCase());
  });

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1>Patient Directory</h1>
        <p>Comprehensive patient records repository for hospital administration</p>
      </div>

      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">All Registered Patients</span>
          <input
            className="form-control"
            style={{ width: 220 }}
            placeholder="🔍 Search patient directory…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        {loading ? (
          <div className="loading-wrap"><div className="spinner"/></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">👥</div>
            <p>No patients match the search query</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Patient ID</th>
                <th>Name</th>
                <th>Birth Date</th>
                <th>Gender</th>
                <th>Blood Type</th>
                <th>Address</th>
                <th>Emergency Contact</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id}>
                  <td>#{p.id}</td>
                  <td>👤 {p.user?.first_name} {p.user?.last_name || p.user?.username}</td>
                  <td>{p.date_of_birth}</td>
                  <td><span className="badge badge-purple">{p.gender}</span></td>
                  <td><span className="badge badge-red">{p.blood_group}</span></td>
                  <td>{p.address}</td>
                  <td>{p.emergency_contact_name} ({p.emergency_contact_phone})</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </DashboardLayout>
  );
}
