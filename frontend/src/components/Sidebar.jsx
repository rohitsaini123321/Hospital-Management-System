import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_CONFIG = {
  DOCTOR: {
    label: 'Doctor Portal',
    icon: '🩺',
    color: 'var(--doctor)',
    links: [
      { to: '/doctor/dashboard',    icon: '📊', label: 'Dashboard' },
      { to: '/doctor/appointments', icon: '📅', label: 'Appointments' },
      { to: '/doctor/patients',     icon: '👤', label: 'My Patients' },
      { to: '/doctor/availability', icon: '🕐', label: 'Availability' },
      { to: '/doctor/records',      icon: '📝', label: 'Write Record' },
      { to: '/doctor/avl-doctors',  icon: '👥', label: 'AVL Doctors' },
    ],
  },
  STAFF: {
    label: 'Staff Portal',
    icon: '🏥',
    color: 'var(--staff)',
    links: [
      { to: '/staff/dashboard',    icon: '📊', label: 'Dashboard' },
      { to: '/staff/appointments', icon: '📅', label: 'Appointments' },
      { to: '/staff/patients',     icon: '👥', label: 'Patients' },
    ],
  },
  PATIENT: {
    label: 'Patient Portal',
    icon: '❤️',
    color: 'var(--patient)',
    links: [
      { to: '/patient/dashboard',    icon: '📊', label: 'Dashboard' },
      { to: '/patient/appointments', icon: '📅', label: 'My Appointments' },
      { to: '/patient/booking',      icon: '➕', label: 'Book Appointment' },
      { to: '/patient/records',      icon: '📋', label: 'Medical Records' },
    ],
  },
  ADMIN: {
    label: 'Admin Portal',
    icon: '⚙️',
    color: 'var(--admin)',
    links: [
      { to: '/admin/dashboard', icon: '📊', label: 'Dashboard' },
    ],
  },
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const cfg = NAV_CONFIG[user?.role] || NAV_CONFIG.PATIENT;

  return (
    <aside className="sidebar" style={{ '--accent': cfg.color, '--accent-dim': cfg.color.replace(')', ',0.12)').replace('var(--', 'rgba(') }}>
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon" style={{ background: `${cfg.color}22`, color: cfg.color }}>{cfg.icon}</div>
        <div>
          <div className="sidebar-logo-text">HMS</div>
          <div className="sidebar-logo-role">{cfg.label}</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-section-label">Navigation</div>
        {cfg.links.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            style={({ isActive }) => isActive ? { color: cfg.color, background: `${cfg.color}18` } : {}}
          >
            <span className="icon">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button
          className="sidebar-link btn-logout"
          onClick={logout}
          style={{ width: '100%', border: 'none', background: 'none' }}
        >
          <span className="icon">🚪</span>
          Sign Out
        </button>
      </div>
    </aside>
  );
}
