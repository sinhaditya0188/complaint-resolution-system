import { useState } from 'react';
import { loginUser, registerUser } from '../api';

export default function Login({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'customer' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async () => {
    setLoading(true);
    setError('');
    try {
      const res = isRegister ? await registerUser(form) : await loginUser(form);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('role', res.data.role);
      localStorage.setItem('name', res.data.name || form.name);
      onLogin(res.data.role);
    } catch (err) {
      setError(err.response?.data?.detail || 'Something went wrong');
    }
    setLoading(false);
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>🎫 Complaint Resolution System</h2>
        <p style={styles.sub}>{isRegister ? 'Create your account' : 'Sign in to continue'}</p>

        {isRegister && (
          <input style={styles.input} name="name" placeholder="Full Name"
            value={form.name} onChange={handle} />
        )}
        <input style={styles.input} name="email" placeholder="Email" type="email"
          value={form.email} onChange={handle} />
        <input style={styles.input} name="password" placeholder="Password" type="password"
          value={form.password} onChange={handle} />

        {isRegister && (
          <select style={styles.input} name="role" value={form.role} onChange={handle}>
            <option value="customer">Customer</option>
            <option value="agent">Agent</option>
            <option value="admin">Admin</option>
          </select>
        )}

        {error && <p style={styles.error}>{error}</p>}

        <button style={styles.btn} onClick={submit} disabled={loading}>
          {loading ? 'Please wait...' : isRegister ? 'Register' : 'Login'}
        </button>

        <p style={styles.toggle}>
          {isRegister ? 'Already have an account? ' : "Don't have an account? "}
          <span style={styles.link} onClick={() => setIsRegister(!isRegister)}>
            {isRegister ? 'Login' : 'Register'}
          </span>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center',
    justifyContent: 'center', background: '#f0f2f5' },
  card: { background: '#fff', padding: '2rem', borderRadius: '12px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.1)', width: '100%', maxWidth: '400px' },
  title: { textAlign: 'center', marginBottom: '6px', color: '#1a1a2e' },
  sub: { textAlign: 'center', color: '#666', marginBottom: '1.5rem', fontSize: '14px' },
  input: { width: '100%', padding: '10px 14px', marginBottom: '12px',
    border: '1px solid #ddd', borderRadius: '8px', fontSize: '14px',
    boxSizing: 'border-box', outline: 'none' },
  btn: { width: '100%', padding: '12px', background: '#4f46e5', color: '#fff',
    border: 'none', borderRadius: '8px', fontSize: '15px', cursor: 'pointer',
    fontWeight: '600' },
  error: { color: '#e53e3e', fontSize: '13px', marginBottom: '8px' },
  toggle: { textAlign: 'center', marginTop: '1rem', fontSize: '14px', color: '#666' },
  link: { color: '#4f46e5', cursor: 'pointer', fontWeight: '600' }
};