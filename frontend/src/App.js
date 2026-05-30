import { useState } from 'react';
import Login from './pages/Login';
import CustomerDashboard from './pages/CustomerDashboard';
import AgentDashboard from './pages/AgentDashboard';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  const [role, setRole] = useState(localStorage.getItem('role'));

  const handleLogin = (userRole) => setRole(userRole);

  const handleLogout = () => {
    localStorage.clear();
    setRole(null);
  };

  if (!role) return <Login onLogin={handleLogin} />;

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5', fontFamily: 'sans-serif' }}>
      <div style={{ background: '#4f46e5', padding: '1rem 2rem',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0, color: '#fff' }}>🎫 Complaint Resolution System</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ color: '#fff' }}>
            Role: <strong>{role.toUpperCase()}</strong>
          </span>
          <button onClick={handleLogout} style={{ padding: '6px 14px',
            background: '#fff', color: '#4f46e5', border: 'none',
            borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}>
            Logout
          </button>
        </div>
      </div>
      <div style={{ padding: '2rem' }}>
        {role === 'customer' && <CustomerDashboard />}
        {role === 'agent' && <AgentDashboard />}
        {role === 'admin' && <AdminDashboard />}
      </div>
    </div>
  );
}

export default App;