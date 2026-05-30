import { useState, useEffect } from 'react';
import { getAllComplaints } from '../api';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell,
  LineChart, Line, ResponsiveContainer, Legend } from 'recharts';

export default function AdminDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllComplaints().then(res => {
      setComplaints(res.data.complaints);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const downloadCSV = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:8080/analytics/export', {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'complaints_report.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Download failed', err);
    }
  };

  if (loading) return <div style={styles.loading}>Loading analytics...</div>;

  // Category data
  const categoryCount = {};
  complaints.forEach(c => {
    categoryCount[c.category] = (categoryCount[c.category] || 0) + 1;
  });
  const categoryData = Object.entries(categoryCount).map(([name, value]) => ({ name, value }));

  // Priority data
  const priorityCount = {};
  complaints.forEach(c => {
    priorityCount[c.priority] = (priorityCount[c.priority] || 0) + 1;
  });
  const priorityData = Object.entries(priorityCount).map(([name, value]) => ({ name, value }));

  // Status data
  const statusCount = { open: 0, in_progress: 0, resolved: 0 };
  complaints.forEach(c => { statusCount[c.status] = (statusCount[c.status] || 0) + 1; });
  const statusData = Object.entries(statusCount).map(([name, value]) => ({ name, value }));

  // Daily volume (last 7 days)
  const dailyCount = {};
  complaints.forEach(c => {
    const date = c.created_at ? c.created_at.split(' ')[0] : 'Unknown';
    dailyCount[date] = (dailyCount[date] || 0) + 1;
  });
  const dailyData = Object.entries(dailyCount)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-7)
    .map(([date, count]) => ({ date: date.slice(5), count }));

  const COLORS = ['#4f46e5', '#7c3aed', '#a855f7', '#c084fc', '#e879f9'];
  const STATUS_COLORS = { open: '#3182ce', in_progress: '#dd6b20', resolved: '#38a169' };
  const PRIORITY_COLORS = { high: '#e53e3e', medium: '#dd6b20', low: '#38a169' };

  const totalResolved = statusCount.resolved;
  const resolutionRate = complaints.length > 0 ?
    Math.round((totalResolved / complaints.length) * 100) : 0;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h3 style={{ margin: 0, fontSize: '20px', color: '#1a1a2e' }}>📊 Admin Dashboard</h3>
        <button onClick={downloadCSV} style={{
          padding: '10px 20px', background: '#38a169', color: '#fff',
          border: 'none', borderRadius: '8px', cursor: 'pointer',
          fontWeight: '600', fontSize: '14px'
        }}>
          ⬇️ Download CSV Report
        </button>
      </div>

      {/* Summary Cards */}
      <div style={styles.summaryGrid}>
        <div style={styles.summaryCard}>
          <div style={styles.summaryNum}>{complaints.length}</div>
          <div style={styles.summaryLabel}>Total Complaints</div>
        </div>
        <div style={{...styles.summaryCard, borderTop: '4px solid #3182ce'}}>
          <div style={{...styles.summaryNum, color: '#3182ce'}}>{statusCount.open}</div>
          <div style={styles.summaryLabel}>Open</div>
        </div>
        <div style={{...styles.summaryCard, borderTop: '4px solid #dd6b20'}}>
          <div style={{...styles.summaryNum, color: '#dd6b20'}}>{statusCount.in_progress}</div>
          <div style={styles.summaryLabel}>In Progress</div>
        </div>
        <div style={{...styles.summaryCard, borderTop: '4px solid #38a169'}}>
          <div style={{...styles.summaryNum, color: '#38a169'}}>{totalResolved}</div>
          <div style={styles.summaryLabel}>Resolved</div>
        </div>
        <div style={{...styles.summaryCard, borderTop: '4px solid #4f46e5'}}>
          <div style={{...styles.summaryNum, color: '#4f46e5'}}>{resolutionRate}%</div>
          <div style={styles.summaryLabel}>Resolution Rate</div>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div style={styles.chartsRow}>
        {/* Bar Chart - Category */}
        <div style={styles.chartCard}>
          <h4 style={styles.chartTitle}>Complaints by Category</h4>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={categoryData}>
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="value" fill="#4f46e5" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart - Status */}
        <div style={styles.chartCard}>
          <h4 style={styles.chartTitle}>Complaints by Status</h4>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" outerRadius={80}
                dataKey="value" label={({name, value}) => `${name}: ${value}`}>
                {statusData.map((entry) => (
                  <Cell key={entry.name}
                    fill={STATUS_COLORS[entry.name] || '#4f46e5'} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart - Priority */}
        <div style={styles.chartCard}>
          <h4 style={styles.chartTitle}>Complaints by Priority</h4>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={priorityData} cx="50%" cy="50%" outerRadius={80}
                dataKey="value" label={({name, value}) => `${name}: ${value}`}>
                {priorityData.map((entry) => (
                  <Cell key={entry.name}
                    fill={PRIORITY_COLORS[entry.name] || '#4f46e5'} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Line Chart - Daily Volume */}
      <div style={styles.chartCardFull}>
        <h4 style={styles.chartTitle}>Daily Complaint Volume</h4>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={dailyData}>
            <XAxis dataKey="date" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="count" stroke="#4f46e5"
              strokeWidth={2} dot={{ fill: '#4f46e5' }} name="Complaints" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Recent Complaints Table */}
      <div style={styles.tableCard}>
        <h4 style={styles.chartTitle}>Recent Complaints</h4>
        <div style={{ overflowX: 'auto' }}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.thead}>
                <th style={styles.th}>Ticket ID</th>
                <th style={styles.th}>Complaint</th>
                <th style={styles.th}>Category</th>
                <th style={styles.th}>Priority</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Date</th>
              </tr>
            </thead>
            <tbody>
              {complaints.slice(-10).reverse().map(c => (
                <tr key={c.ticket_id} style={styles.tr}>
                  <td style={styles.td}>
                    <span style={styles.ticketId}>{c.ticket_id}</span>
                  </td>
                  <td style={{...styles.td, maxWidth: '200px'}}>
                    <span style={styles.complaintText}>{c.text}</span>
                  </td>
                  <td style={styles.td}>
                    <span style={styles.badge}>{c.category}</span>
                  </td>
                  <td style={styles.td}>
                    <span style={{...styles.badge,
                      background: PRIORITY_COLORS[c.priority] || '#666'}}>
                      {c.priority}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <span style={{...styles.badge,
                      background: STATUS_COLORS[c.status] || '#666'}}>
                      {c.status}
                    </span>
                  </td>
                  <td style={{...styles.td, fontSize: '12px', color: '#888'}}>
                    {c.created_at ? c.created_at.split(' ')[0] : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const styles = {
  loading: { textAlign: 'center', padding: '3rem', color: '#666' },
  title: { margin: '0 0 1.5rem', fontSize: '20px', color: '#1a1a2e' },
  summaryGrid: { display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)',
    gap: '1rem', marginBottom: '1.5rem' },
  summaryCard: { background: '#fff', borderRadius: '12px', padding: '1.2rem',
    textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    borderTop: '4px solid #1a1a2e' },
  summaryNum: { fontSize: '28px', fontWeight: '700', color: '#1a1a2e' },
  summaryLabel: { fontSize: '12px', color: '#888',
    textTransform: 'uppercase', marginTop: '4px' },
  chartsRow: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '1rem', marginBottom: '1rem' },
  chartCard: { background: '#fff', borderRadius: '12px', padding: '1.2rem',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  chartCardFull: { background: '#fff', borderRadius: '12px', padding: '1.2rem',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '1rem' },
  chartTitle: { margin: '0 0 1rem', fontSize: '14px',
    fontWeight: '600', color: '#444' },
  tableCard: { background: '#fff', borderRadius: '12px', padding: '1.2rem',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: '#f7f7ff' },
  th: { padding: '10px 14px', textAlign: 'left', fontSize: '11px',
    fontWeight: '600', color: '#666', textTransform: 'uppercase',
    borderBottom: '1px solid #eee' },
  tr: { borderBottom: '1px solid #f5f5f5' },
  td: { padding: '10px 14px', fontSize: '13px', color: '#333',
    verticalAlign: 'middle' },
  ticketId: { fontFamily: 'monospace', fontWeight: '700',
    color: '#4f46e5', fontSize: '12px' },
  complaintText: { display: '-webkit-box', WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical', overflow: 'hidden',
    fontSize: '12px', color: '#555' },
  badge: { display: 'inline-block', padding: '3px 8px', borderRadius: '20px',
    background: '#4f46e5', color: '#fff', fontSize: '11px',
    fontWeight: '600', textTransform: 'capitalize' },
};