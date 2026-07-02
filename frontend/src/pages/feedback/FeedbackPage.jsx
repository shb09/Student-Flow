import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiSend, FiMessageSquare, FiCheck, FiClock, FiAlertCircle, FiChevronDown } from 'react-icons/fi';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const TYPES = [
  { key: 'suggestion', label: 'Suggestion', icon: '💡', color: 'var(--primary)' },
  { key: 'feature_request', label: 'Feature Request', icon: '🚀', color: 'var(--highlight)' },
  { key: 'bug_report', label: 'Bug Report', icon: '🐛', color: 'var(--danger)' },
  { key: 'complaint', label: 'Complaint', icon: '⚠️', color: 'var(--warning)' },
  { key: 'general', label: 'General', icon: '💬', color: 'var(--info)' },
];

const STATUS_MAP = {
  open: { label: 'Open', color: 'var(--success)' },
  read: { label: 'Read', color: 'var(--info)' },
  resolved: { label: 'Resolved', color: 'var(--primary)' },
  closed: { label: 'Closed', color: 'var(--text-tertiary)' },
};

export default function FeedbackPage() {
  const { user } = useAuth();
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [type, setType] = useState('suggestion');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const fetchFeedback = async () => {
    try {
      const res = await API.get('/feedback');
      setFeedback(res.data.data || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchFeedback(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitting(true);
    try {
      await API.post('/feedback', { type, message: message.trim() });
      toast.success('Feedback submitted!');
      setMessage('');
      setShowForm(false);
      fetchFeedback();
    } catch { toast.error('Failed to submit'); }
    finally { setSubmitting(false); }
  };

  const isAdmin = user?.role === 'admin';

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="page-header">
        <h1 style={{ fontSize: 'var(--heading)', fontWeight: 700, letterSpacing: '-0.02em' }}>
          <FiMessageSquare size={24} style={{ marginRight: 8 }} /> Feedback
        </h1>
        <p className="text-muted" style={{ fontSize: 13 }}>Help us improve StudentFlow</p>
      </div>

      <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))' }}>
        {/* Left: Submit */}
        <motion.div
          className="card"
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex-between" style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 'var(--card-title)', fontWeight: 600 }}>
              {showForm ? '✍️ New Feedback' : '💬 Submit Feedback'}
            </h3>
            {!showForm && (
              <motion.button className="btn btn-primary btn-sm" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                onClick={() => setShowForm(true)}>
                <FiSend size={12} /> New
              </motion.button>
            )}
          </div>

          <AnimatePresence>
            {showForm && (
              <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                onSubmit={handleSubmit}
              >
                <div style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
                  {TYPES.map((t) => (
                    <motion.button
                      key={t.key} type="button"
                      whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                      onClick={() => setType(t.key)}
                      className={`btn btn-xs ${type === t.key ? 'btn-primary' : 'btn-ghost'}`}
                    >
                      {t.icon} {t.label}
                    </motion.button>
                  ))}
                </div>
                <GlassInput multiline rows={4}
                  placeholder="Describe your feedback..."
                  value={message} onChange={e => setMessage(e.target.value)} required
                />
                <div style={{ display: 'flex', gap: 8 }}>
                  <motion.button type="submit" className="btn btn-primary" disabled={submitting || !message.trim()}
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <FiSend size={14} /> {submitting ? 'Sending...' : 'Send'}
                  </motion.button>
                  <motion.button type="button" className="btn btn-ghost" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={() => { setShowForm(false); setMessage(''); }}>
                    Cancel
                  </motion.button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {!showForm && (
            <p className="text-muted text-sm">Share your thoughts, suggestions, or report an issue.</p>
          )}
        </motion.div>

        {/* Right: History */}
        <motion.div className="card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <h3 style={{ fontSize: 'var(--card-title)', fontWeight: 600, marginBottom: 16 }}>📋 History</h3>
          {loading ? (
            <div className="loading"><div className="spinner" /></div>
          ) : feedback.length === 0 ? (
            <div className="empty-state" style={{ padding: '24px 0' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>💬</div>
              <p className="text-muted text-sm">No feedback yet. Be the first!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {feedback.map((item, i) => {
                const typeInfo = TYPES.find(t => t.key === item.type) || TYPES[4];
                const statusInfo = STATUS_MAP[item.status] || STATUS_MAP.open;
                return (
                  <motion.div
                    key={item._id}
                    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    whileHover={{ x: 2 }}
                    style={{
                      padding: '12px 14px', borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-tertiary)', border: '1px solid var(--border)',
                    }}
                  >
                    <div className="flex-between" style={{ marginBottom: 6 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span>{typeInfo.icon}</span>
                        <span style={{ fontSize: 12, fontWeight: 600, color: typeInfo.color }}>{typeInfo.label}</span>
                      </div>
                      <span style={{
                        fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 12,
                        background: `${statusInfo.color}18`, color: statusInfo.color,
                      }}>
                        {statusInfo.label}
                      </span>
                    </div>
                    <p style={{ fontSize: 12.5, color: 'var(--text)', lineHeight: 1.5, marginBottom: item.adminReply ? 8 : 0 }}>
                      {item.message}
                    </p>
                    {item.adminReply && (
                      <motion.div
                        initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                        style={{
                          padding: '8px 10px', borderRadius: 'var(--radius-sm)',
                          background: 'var(--primary-bg)', marginTop: 8,
                          borderLeft: '2px solid var(--primary)',
                        }}
                      >
                        <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--primary)', marginBottom: 2 }}>Admin Reply</div>
                        <p style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>{item.adminReply}</p>
                      </motion.div>
                    )}
                    <div style={{ fontSize: 10, color: 'var(--text-tertiary)', marginTop: 6 }}>
                      {new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
