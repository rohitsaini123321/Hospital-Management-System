import { useAuth } from '../context/AuthContext';
import { useLocation } from 'react-router-dom';

const PAGE_TITLES = {
  '/doctor/dashboard':    'Dashboard',
  '/doctor/appointments': 'Appointments',
  '/doctor/patients':     'My Patients',
  '/doctor/availability': 'Availability Slots',
  '/staff/dashboard':     'Dashboard',
  '/staff/appointments':  'Appointments',
  '/staff/patients':      'Patient Directory',
  '/patient/dashboard':   'Dashboard',
  '/patient/appointments':'My Appointments',
  '/patient/booking':     'Book Appointment',
  '/patient/records':     'Medical Records',
  '/doctor/records':      'Write Record',
  '/doctor/avl-doctors':  'AVL Doctors',
  '/admin/dashboard':     'Admin Overview',
  '/register':            'Create Account',
};

const ROLE_COLORS = {
  DOCTOR:  '#58a6ff',
  STAFF:   '#3fb950',
  PATIENT: '#f78166',
  ADMIN:   '#d2a8ff',
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const title = PAGE_TITLES[pathname] || 'HMS Portal';
  const initials = [user?.firstName?.[0], user?.lastName?.[0]].filter(Boolean).join('') || user?.username?.[0]?.toUpperCase() || '?';
  const color = ROLE_COLORS[user?.role] || '#58a6ff';
  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || user?.username;

  return (
    <header className="navbar">
      <span className="navbar-title">{title}</span>
      <div className="navbar-right">
        <span className="role-badge" style={{ background: `${color}18`, color }}>{user?.role}</span>
        <div className="user-chip">
          <div className="avatar" style={{ background: `${color}22`, color }}>{initials}</div>
          {fullName}
        </div>
        <button className="btn-logout" onClick={logout}>Sign Out</button>
      </div>
    </header>
  );
}
