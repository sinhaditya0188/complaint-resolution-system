import { useState } from 'react';
import { submitComplaint, trackComplaint } from '../api';

export default function CustomerDashboard() {
  const [text, setText] = useState('');
  const [email, setEmail] = useState('');
  const [result, setResult] = useState(null);
  const [ticketId, setTicketId] = useState('');
  const [trackResult, setTrackResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [trackLoading, setTrackLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    if (!text || !email) { setError('Please fill all fields'); return; }
    setLoading(true); setError(''); setResult(null);
    try {
      const res = await submitComplaint({ text, customer_email: email });
      setResult(res.data);
      setText(''); setEmail('');
    } catch (err) {
      setError(err.response?.data?.detail || 'Submission failed');
    }
    setLoading(false);
  };

  const track = async () => {
    if (!ticketId) return;
    setTrackLoading(true); setTrackResult(null);
    try {
      const res = await trackComplaint(ticketId);
      setTrackResult(res.data);
    } catch (err) {
      setTrackResult({ error: 'Ticket not found' });
    }
    setTrackLoading(false);
  };

  const priorityColor = { high: '#e53e3e', medium: '#dd6b20', low: '#38a169' };
  const statusColor = { open: '#3182ce', in_progress: '#dd6b20', resolved: '#38a169' };

  return (
    <div style={styles.container}>

      {/* Submit Complaint */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>📝 Submit a Complaint</h3>
        <p style={styles.cardSub}>Describe your issue — AI will classify it automatically</p>

        <textarea style={styles.textarea} placeholder="Describe your complaint in detail..."
          value={text} onChange={e => setText(e.target.value)} rows={4} />

        <input style={styles.input} type="email" placeholder="Your email address"
          value={email} onChange={e => setEmail(e.target.value)} />

        {error && <p style={styles.error}>{error}</p>}

        <button style={styles.btn} onClick={submit} disabled={loading}>
          {loading ? '🤖 AI is analyzing...' : '🚀 Submit Complaint'}
        </button>

        {result && (
          <div style={styles.resultBox}>
            <p style={styles.successMsg}>✅ Complaint submitted successfully!</p>
            <div style={styles.resultGrid}>
              <div style={styles.resultItem}>
                <span style={styles.resultLabel}>Ticket ID</span>
                <span style={styles.ticketId}>{result.ticket_id}</span>
              </div>
              <div style={styles.resultItem}>
                <span style={styles.resultLabel}>Category</span>
                <span style={styles.badge}>{result.category}</span>
              </div>
              <div style={styles.resultItem}>
                <span style={styles.resultLabel}>Priority</span>
                <span style={{...styles.badge, background: priorityColor[result.priority] || '#666'}}>
                  {result.priority}
                </span>
              </div>
              <div style={styles.resultItem}>
                <span style={styles.resultLabel}>Sentiment</span>
                <span style={styles.badge}>{result.sentiment}</span>
              </div>
              <div style={styles.resultItem}>
                <span style={styles.resultLabel}>Status</span>
                <span style={{...styles.badge, background: statusColor[result.status] || '#666'}}>
                  {result.status}
                </span>
              </div>
            </div>
            <p style={styles.saveNote}>💾 Save your Ticket ID to track this complaint</p>
          </div>
        )}
      </div>

      {/* Track Complaint */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>🔍 Track Your Complaint</h3>
        <p style={styles.cardSub}>Enter your ticket ID to check the current status</p>

        <div style={styles.trackRow}>
          <input style={{...styles.input, flex: 1, marginBottom: 0}}
            placeholder="Enter Ticket ID (e.g. TKT-3EB0D277)"
            value={ticketId} onChange={e => setTicketId(e.target.value)} />
          <button style={styles.trackBtn} onClick={track} disabled={trackLoading}>
            {trackLoading ? '...' : 'Track'}
          </button>
        </div>

        {trackResult && !trackResult.error && (
          <div style={styles.trackResult}>
            <div style={styles.trackRow2}>
              <span style={styles.resultLabel}>Ticket</span>
              <span style={styles.ticketId}>{trackResult.ticket_id}</span>
            </div>
            <div style={styles.trackRow2}>
              <span style={styles.resultLabel}>Status</span>
              <span style={{...styles.badge, background: statusColor[trackResult.status] || '#666'}}>
                {trackResult.status}
              </span>
            </div>
            <div style={styles.trackRow2}>
              <span style={styles.resultLabel}>Category</span>
              <span style={styles.badge}>{trackResult.category}</span>
            </div>
            <div style={styles.trackRow2}>
              <span style={styles.resultLabel}>Priority</span>
              <span style={{...styles.badge, background: priorityColor[trackResult.priority] || '#666'}}>
                {trackResult.priority}
              </span>
            </div>
            <div style={{...styles.trackRow2, flexDirection: 'column', alignItems: 'flex-start'}}>
              <span style={styles.resultLabel}>Complaint</span>
              <p style={styles.complaintText}>{trackResult.text}</p>
            </div>
          </div>
        )}
        {trackResult?.error && <p style={styles.error}>{trackResult.error}</p>}
      </div>

    </div>
  );
}

const styles = {
  container: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' },
  card: { background: '#fff', borderRadius: '12px', padding: '1.5rem',
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)', border: '1px solid #eee' },
  cardTitle: { margin: '0 0 4px', color: '#1a1a2e', fontSize: '18px' },
  cardSub: { color: '#666', fontSize: '13px', marginBottom: '1.2rem' },
  textarea: { width: '100%', padding: '10px 14px', border: '1px solid #ddd',
    borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box',
    resize: 'vertical', fontFamily: 'sans-serif', marginBottom: '10px' },
  input: { width: '100%', padding: '10px 14px', border: '1px solid #ddd',
    borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box', marginBottom: '12px' },
  btn: { width: '100%', padding: '12px', background: '#4f46e5', color: '#fff',
    border: 'none', borderRadius: '8px', fontSize: '15px', cursor: 'pointer', fontWeight: '600' },
  error: { color: '#e53e3e', fontSize: '13px', marginBottom: '8px' },
  resultBox: { marginTop: '1.2rem', background: '#f7f7ff', borderRadius: '10px',
    padding: '1rem', border: '1px solid #e0e0ff' },
  successMsg: { color: '#38a169', fontWeight: '600', marginBottom: '10px' },
  resultGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' },
  resultItem: { display: 'flex', flexDirection: 'column', gap: '4px' },
  resultLabel: { fontSize: '11px', color: '#888', textTransform: 'uppercase', letterSpacing: '0.05em' },
  ticketId: { fontFamily: 'monospace', fontWeight: '700', color: '#4f46e5', fontSize: '15px' },
  badge: { display: 'inline-block', padding: '3px 10px', borderRadius: '20px',
    background: '#4f46e5', color: '#fff', fontSize: '12px', fontWeight: '600',
    textTransform: 'capitalize' },
  saveNote: { marginTop: '10px', fontSize: '12px', color: '#888', fontStyle: 'italic' },
  trackRow: { display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '12px' },
  trackBtn: { padding: '10px 20px', background: '#4f46e5', color: '#fff',
    border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', whiteSpace: 'nowrap' },
  trackResult: { background: '#f7f7ff', borderRadius: '10px', padding: '1rem',
    border: '1px solid #e0e0ff', display: 'flex', flexDirection: 'column', gap: '10px' },
  trackRow2: { display: 'flex', alignItems: 'center', gap: '10px' },
  complaintText: { margin: '4px 0 0', color: '#444', fontSize: '14px', lineHeight: '1.5' },
};