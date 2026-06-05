import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ROLE_HOME = {
  DOCTOR:  '/doctor/dashboard',
  STAFF:   '/staff/dashboard',
  PATIENT: '/patient/dashboard',
  ADMIN:   '/admin/dashboard',
};

export default function RoleRoute({ children, allowedRole }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== allowedRole) return <Navigate to={ROLE_HOME[user.role] || '/login'} replace />;
  return children;
}
