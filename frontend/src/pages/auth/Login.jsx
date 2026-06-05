import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ROLE_HOME = {
  DOCTOR:  '/doctor/dashboard',
  STAFF:   '/staff/dashboard',
  PATIENT: '/patient/dashboard',
  ADMIN:   '/admin/dashboard',
};

export default function Login() {
  const { login } = useAuth();
  const navigate   = useNavigate();
  const [form, setForm]     = useState({ username: '', password: '' });
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const profile = await login(form.username, form.password);
      navigate(ROLE_HOME[profile.role] || '/login', { replace: true });
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      {/* Background orbs */}
      <div className="login-bg-orb orb-1" />
      <div className="login-bg-orb orb-2" />

      <div className="login-card">
        {/* Logo */}
        <div className="login-logo">
          <div className="login-logo-icon">H</div>
          <div>
            <div className="login-logo-name">HMS Portal</div>
            <div className="login-logo-sub">Hospital Management System</div>
          </div>
        </div>

        <h1 className="login-title">Welcome back</h1>
        <p className="login-sub">Sign in to access your portal</p>

        {error && <div className="login-error">⚠️ {error}</div>}

        <form onSubmit={handleSubmit} id="login-form">
          <div className="login-input-wrap">
            <span className="input-icon">👤</span>
            <input
              id="username"
              type="text"
              placeholder="Username"
              autoComplete="username"
              value={form.username}
              onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
              required
            />
          </div>

          <div className="login-input-wrap">
            <span className="input-icon">🔒</span>
            <input
              id="password"
              type="password"
              placeholder="Password"
              autoComplete="current-password"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              required
            />
          </div>

          <button id="login-submit" className="login-btn" type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In →'}
          </button>
        </form>

        <div className="login-footer">
          <p>Doctors · Staff · Patients — all in one place</p>
          <p style={{ marginTop: 8 }}>
            New here? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
