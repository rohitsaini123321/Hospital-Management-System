import { createContext, useContext, useState, useEffect } from 'react';
import API from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]   = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('hms_user');
    if (stored) setUser(JSON.parse(stored));
    setLoading(false);
  }, []);

  async function login(username, password) {
    const { data } = await API.post('/auth/login/', { username, password });
    // data contains: access, refresh, role, username, first_name, last_name, user_id
    localStorage.setItem('access_token',  data.access);
    localStorage.setItem('refresh_token', data.refresh);
    const profile = {
      id:         data.user_id,
      username:   data.username,
      firstName:  data.first_name,
      lastName:   data.last_name,
      role:       data.role,   // DOCTOR | STAFF | PATIENT | ADMIN
    };
    localStorage.setItem('hms_user', JSON.stringify(profile));
    setUser(profile);
    return profile;
  }

  async function register(values) {
    const { username, password, email, first_name, last_name, phone_number } = values;
    await API.post('/auth/register/', {
      username,
      password,
      email,
      first_name,
      last_name,
      phone_number,
      role: 'PATIENT',
    });
    return login(username, password);
  }

  function logout() {
    localStorage.clear();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
