import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';

export default function AdminDashboard() {
  const { user } = useAuth();
  return (
    <DashboardLayout>
      <div className="page-header" style={{ '--accent': 'var(--admin)' }}>
        <h1>Admin Control Panel</h1>
        <p>Full administrative capabilities</p>
      </div>

      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">System Status</span>
        </div>
        <div className="panel-body">
          <p style={{ marginBottom: 16 }}>Welcome, <strong>{user?.username}</strong>. You are currently logged in as a system Administrator.</p>
          <p style={{ color: 'var(--text-muted)' }}>
            For database configurations, direct model edits, or user registrations, please visit the main Django Admin Site:
          </p>
          <a
            href="http://localhost:8000/admin/"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
            style={{ marginTop: 16, display: 'inline-flex', background: 'var(--admin)', color: '#0d1117' }}
          >
            Go to Django Admin →
          </a>
        </div>
      </div>
    </DashboardLayout>
  );
}
