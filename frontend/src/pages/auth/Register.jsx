import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phoneNumber: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await API.post('/auth/register/', {
        username: form.username,
        password: form.password,
        email: form.email,
        first_name: form.firstName,
        last_name: form.lastName,
        phone_number: form.phoneNumber,
        role: 'PATIENT',
      });

      await login(form.username, form.password);
      navigate('/patient/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.detail || Object.values(err.response?.data || {}).flat().join(' ') || 'Failed to register.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-bg-orb orb-1" />
      <div className="login-bg-orb orb-2" />

      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo-icon">H</div>
          <div>
            <div className="login-logo-name">HMS Portal</div>
            <div className="login-logo-sub">Create your patient account</div>
          </div>
        </div>

        <h1 className="login-title">Sign up</h1>
        <p className="login-sub">Register as a patient to book appointments and view records.</p>

        {error && <div className="login-error">⚠️ {error}</div>}

        <form onSubmit={handleSubmit} id="register-form">
          <div className="login-input-wrap">
            <span className="input-icon">👤</span>
            <input
              type="text"
              placeholder="Username"
              value={form.username}
              onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
              required
            />
          </div>

          <div className="login-input-wrap">
            <span className="input-icon">✉️</span>
            <input
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              required
            />
          </div>

          <div className="login-input-wrap">
            <span className="input-icon">🔒</span>
            <input
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              required
            />
          </div>

          <div className="login-input-wrap">
            <span className="input-icon">😀</span>
            <input
              type="text"
              placeholder="First name"
              value={form.firstName}
              onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))}
              required
            />
          </div>

          <div className="login-input-wrap">
            <span className="input-icon">🙂</span>
            <input
              type="text"
              placeholder="Last name"
              value={form.lastName}
              onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))}
            />
          </div>

          <div className="login-input-wrap">
            <span className="input-icon">📞</span>
            <input
              type="text"
              placeholder="Phone number"
              value={form.phoneNumber}
              onChange={e => setForm(f => ({ ...f, phoneNumber: e.target.value }))}
            />
          </div>

          <button id="register-submit" className="login-btn" type="submit" disabled={loading}>
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <div className="login-footer">
          <p>
            Already have an account? <Link to="/login">Sign in here.</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
