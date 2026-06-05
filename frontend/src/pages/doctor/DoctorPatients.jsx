import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import API from '../../api/client';

export default function DoctorPatients() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch]     = useState('');
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    API.get('/patients/profiles/')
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
        <h1>My Patients</h1>
        <p>Patients you have seen or have upcoming appointments with</p>
      </div>
      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">Patient Directory</span>
          <input className="form-control" style={{ width:220 }} placeholder="🔍 Search patients…"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        {loading ? <div className="loading-wrap"><div className="spinner"/></div> :
          filtered.length === 0 ? <div className="empty-state"><div className="empty-icon">👥</div><p>No patients found</p></div> :
          <table>
            <thead><tr><th>Name</th><th>Gender</th><th>Blood Group</th><th>Phone</th><th>Emergency Contact</th></tr></thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id}>
                  <td>👤 {p.user?.first_name} {p.user?.last_name || p.user?.username}</td>
                  <td><span className="badge badge-purple">{p.gender}</span></td>
                  <td><span className="badge badge-red">{p.blood_group}</span></td>
                  <td>{p.user?.phone_number || '—'}</td>
                  <td>{p.emergency_contact_name} · {p.emergency_contact_phone}</td>
                </tr>
              ))}
            </tbody>
          </table>
        }
      </div>
    </DashboardLayout>
  );
}
