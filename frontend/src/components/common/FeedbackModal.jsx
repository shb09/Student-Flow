import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiX, FiSend, FiStar, FiMessageSquare } from 'react-icons/fi';
import API from '../../services/api';

const types = [
  { value: 'suggestion', label: 'Suggestion', icon: <FiStar size={14} /> },
  { value: 'bug', label: 'Bug Report', icon: <FiMessageSquare size={14} /> },
  { value: 'report', label: 'General', icon: <FiMessageSquare size={14} /> },
];

export default function FeedbackModal({ open, onClose }) {
  const [type, setType] = useState('suggestion');
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState('');
  const [hoveredStar, setHoveredStar] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) {
      toast.error('Please enter a message');
      return;
    }
    setSubmitting(true);
    try {
      await API.post('/feedback', { type, rating, message: message.trim() });
      toast.success('Feedback sent — thank you!');
      setMessage('');
      setRating(0);
      setType('suggestion');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send feedback');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          style={{
            position: 'fixed', inset: 0, zIndex: 1000,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)',
            padding: 20,
          }}
        >
          <motion.div
            className="card"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%', maxWidth: 440,
              backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)',
              background: 'color-mix(in srgb, var(--surface-solid) 92%, transparent)',
              border: '1px solid var(--border)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                <FiMessageSquare size={15} /> Send Feedback
              </h3>
              <motion.button
                className="btn btn-ghost btn-xs"
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                style={{ width: 28, height: 28, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                aria-label="Close"
              >
                <FiX size={14} />
              </motion.button>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>Type</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  {types.map((t) => (
                    <motion.button
                      key={t.value}
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setType(t.value)}
                      style={{
                        flex: 1, padding: '8px 8px', fontSize: 11, fontWeight: 600,
                        borderRadius: 'var(--radius-sm)', cursor: 'pointer',
                        border: `1px solid ${type === t.value ? 'var(--primary)' : 'var(--border)'}`,
                        background: type === t.value ? 'var(--primary-bg)' : 'transparent',
                        color: type === t.value ? 'var(--primary)' : 'var(--text-secondary)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
                        transition: 'all 0.15s',
                      }}
                    >
                      {t.icon} {t.label}
                    </motion.button>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>Rating</label>
                <div style={{ display: 'flex', gap: 2 }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <motion.button
                      key={star}
                      type="button"
                      whileTap={{ scale: 0.85 }}
                      onMouseEnter={() => setHoveredStar(star)}
                      onMouseLeave={() => setHoveredStar(0)}
                      onClick={() => setRating(star === rating ? 0 : star)}
                      style={{
                        background: 'none', border: 'none', cursor: 'pointer', padding: 2,
                        color: star <= (hoveredStar || rating) ? '#f59e0b' : 'var(--text-tertiary)',
                        transition: 'color 0.1s',
                      }}
                      aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                    >
                      <FiStar size={18} fill={star <= (hoveredStar || rating) ? '#f59e0b' : 'none'} />
                    </motion.button>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label htmlFor="feedback-message" style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>Message</label>
                <textarea
                  id="feedback-message"
                  className="form-control"
                  rows={4}
                  placeholder="Share your thoughts, suggestions, or report an issue..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  style={{ resize: 'vertical', minHeight: 80, fontSize: 12.5 }}
                />
              </div>

              <motion.button
                type="submit"
                className="btn btn-primary btn-block"
                disabled={submitting}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
              >
                <FiSend size={13} />
                {submitting ? 'Sending...' : 'Send Feedback'}
              </motion.button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
