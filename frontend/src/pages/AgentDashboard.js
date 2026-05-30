import { useState, useEffect } from 'react';
import { getAllComplaints, updateStatus } from '../api';

export default function AgentDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState('');
  const [filter, setFilter] = useState('all');

  const fetchComplaints = async () => {
    try {
      const res = await getAllComplaints();
      setComplaints(res.data.complaints);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => { fetchComplaints(); }, []);

  const handleStatusUpdate = async (ticketId, status) => {
    setUpdating(ticketId);
    try {
      await updateStatus(ticketId, status);
      await fetchComplaints();
    } catch (err) {
      console.error(err);
    }
    setUpdating('');
  };

  const priorityColor = { high: '#e53e3e', medium: '#dd6b20', low: '#38a169' };
  const statusColor = { open: '#3182ce', in_progress: '#dd6b20', resolved: '#38a169' };

  const filtered = filter === 'all' ? complaints :
    complaints.filter(c => c.status === filter);

  if (loading) return <div style={styles.loading}>Loading complaints...</div>;

  return (
    <div>
      <div style={styles.header}>
        <h3 style={styles.title}>🛠️ Agent Dashboard</h3>
        <div style={styles.stats}>
          <div style={styles.stat}>
            <span style={styles.statNum}>{complaints.length}</span>
            <span style={styles.statLabel}>Total</span>
          </div>
          <div style={styles.stat}>
            <span style={{...styles.statNum, color: '#3182ce'}}>
              {complaints.filter(c => c.status === 'open').length}
            </span>
            <span style={styles.statLabel}>Open</span>
          </div>
          <div style={styles.stat}>
            <span style={{...styles.statNum, color: '#dd6b20'}}>
              {complaints.filter(c => c.status === 'in_progress').length}
            </span>
            <span style={styles.statLabel}>In Progress</span>
          </div>
          <div style={styles.stat}>
            <span style={{...styles.statNum, color: '#38a169'}}>
              {complaints.filter(c => c.status === 'resolved').length}
            </span>
            <span style={styles.statLabel}>Resolved</span>
          </div>
        </div>
      </div>

      {/* Filter Buttons */}
      <div style={styles.filterRow}>
        {['all', 'open', 'in_progress', 'resolved'].map(f => (
          <button key={f} style={{...styles.filterBtn,
            background: filter === f ? '#4f46e5' : '#fff',
            color: filter === f ? '#fff' : '#444'}}
            onClick={() => setFilter(f)}>
            {f === 'all' ? 'All' : f === 'in_progress' ? 'In Progress' :
              f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Complaints Table */}
      {filtered.length === 0 ? (
        <div style={styles.empty}>No complaints found</div>
      ) : (
        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.thead}>
                <th style={styles.th}>Ticket ID</th>
                <th style={styles.th}>Complaint</th>
                <th style={styles.th}>Category</th>
                <th style={styles.th}>Priority</th>
                <th style={styles.th}>Sentiment</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.ticket_id} style={styles.tr}>
                  <td style={styles.td}>
                    <span style={styles.ticketId}>{c.ticket_id}</span>
                  </td>
                  <td style={{...styles.td, maxWidth: '220px'}}>
                    <span style={styles.complaintText}>{c.text}</span>
                  </td>
                  <td style={styles.td}>
                    <span style={styles.badge}>{c.category}</span>
                  </td>
                  <td style={styles.td}>
                    <span style={{...styles.badge,
                      background: priorityColor[c.priority] || '#666'}}>
                      {c.priority}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <span style={styles.badge}>{c.sentiment}</span>
                  </td>
                  <td style={styles.td}>
                    <span style={{...styles.badge,
                      background: statusColor[c.status] || '#666'}}>
                      {c.status}
                    </span>
                  </td>
                  <td style={styles.td}>
                    {c.status !== 'resolved' ? (
                      <select style={styles.select}
                        value={c.status}
                        disabled={updating === c.ticket_id}
                        onChange={(e) => handleStatusUpdate(c.ticket_id, e.target.value)}>
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    ) : (
                      <span style={styles.resolvedTag}>✅ Done</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const styles = {
  loading: { textAlign: 'center', padding: '3rem', color: '#666' },
  header: { display: 'flex', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' },
  title: { margin: 0, fontSize: '20px', color: '#1a1a2e' },
  stats: { display: 'flex', gap: '1rem' },
  stat: { background: '#fff', borderRadius: '10px', padding: '10px 20px',
    textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    display: 'flex', flexDirection: 'column' },
  statNum: { fontSize: '24px', fontWeight: '700', color: '#1a1a2e' },
  statLabel: { fontSize: '11px', color: '#888', textTransform: 'uppercase' },
  filterRow: { display: 'flex', gap: '8px', marginBottom: '1rem', flexWrap: 'wrap' },
  filterBtn: { padding: '6px 16px', border: '1px solid #ddd',
    borderRadius: '20px', cursor: 'pointer', fontSize: '13px', fontWeight: '500' },
  tableWrap: { background: '#fff', borderRadius: '12px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)', overflow: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: '#f7f7ff' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: '12px',
    fontWeight: '600', color: '#666', textTransform: 'uppercase',
    letterSpacing: '0.05em', borderBottom: '1px solid #eee' },
  tr: { borderBottom: '1px solid #f0f0f0' },
  td: { padding: '12px 16px', fontSize: '14px', color: '#333',
    verticalAlign: 'middle' },
  ticketId: { fontFamily: 'monospace', fontWeight: '700',
    color: '#4f46e5', fontSize: '13px' },
  complaintText: { display: '-webkit-box', WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical', overflow: 'hidden', fontSize: '13px', color: '#555' },
  badge: { display: 'inline-block', padding: '3px 10px', borderRadius: '20px',
    background: '#4f46e5', color: '#fff', fontSize: '12px',
    fontWeight: '600', textTransform: 'capitalize' },
  select: { padding: '6px 10px', borderRadius: '6px', border: '1px solid #ddd',
    fontSize: '13px', cursor: 'pointer', background: '#fff' },
  resolvedTag: { fontSize: '13px', color: '#38a169', fontWeight: '600' },
  empty: { textAlign: 'center', padding: '3rem', color: '#999',
    background: '#fff', borderRadius: '12px' },
};