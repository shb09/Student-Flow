import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiStar, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import API from '../../services/api';

const REVIEW_INTERVAL = 30 * 24 * 60 * 60 * 1000;

export default function ReviewPopup() {
  const [visible, setVisible] = useState(false);
  const [rating, setRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const lastReview = localStorage.getItem('sf-last-review');
    const now = Date.now();
    if (!lastReview || now - parseInt(lastReview) > REVIEW_INTERVAL) {
      const timer = setTimeout(() => setVisible(true), 3000);
      return () => clearTimeout(timer);
    }
  }, []);

  const submitRating = async (r) => {
    setRating(r);
    setSubmitting(true);
    try {
      const message = r <= 3
        ? `Rated ${r}/5 — could be improved`
        : `Rated ${r}/5 — enjoying StudentFlow!`;
      await API.post('/feedback', { type: 'report', rating: r, message });
      toast.success('Thanks for your feedback!');
    } catch {
      // silently fail
    } finally {
      setSubmitting(false);
      setVisible(false);
      localStorage.setItem('sf-last-review', String(Date.now()));
    }
  };

  const dismiss = () => {
    setVisible(false);
    localStorage.setItem('sf-last-review', String(Date.now()));
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          style={{
            position: 'fixed', bottom: 24, right: 24, zIndex: 1000,
            maxWidth: 320, width: '100%',
            padding: '20px 24px',
            borderRadius: 'var(--radius-lg)',
            backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)',
            background: 'color-mix(in srgb, var(--surface-solid) 94%, transparent)',
            border: '1px solid var(--border)',
            boxShadow: 'var(--shadow-xl)',
          }}
        >
          <button
            onClick={dismiss}
            style={{
              position: 'absolute', top: 8, right: 8,
              background: 'none', border: 'none', cursor: 'pointer',
              color: 'var(--text-tertiary)', padding: 4,
              display: 'flex',
            }}
            aria-label="Dismiss"
          >
            <FiX size={14} />
          </button>

          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 2 }}>How is StudentFlow?</div>
          <div style={{ fontSize: 11.5, color: 'var(--text-tertiary)', marginBottom: 12 }}>
            Your feedback helps us improve.
          </div>

          {rating === 0 ? (
            <div style={{ display: 'flex', gap: 3 }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <motion.button
                  key={star}
                  whileTap={{ scale: 0.85 }}
                  whileHover={{ scale: 1.1 }}
                  onClick={() => submitRating(star)}
                  disabled={submitting}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    padding: 4, color: 'var(--text-tertiary)',
                    transition: 'color 0.15s',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = '#f59e0b'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-tertiary)'; }}
                  aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                >
                  <FiStar size={22} />
                </motion.button>
              ))}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{ fontSize: 12, color: 'var(--text-secondary)' }}
            >
              {submitting ? 'Sending...' : 'Thanks!'}
            </motion.div>
          )}

          <button
            onClick={dismiss}
            style={{
              marginTop: 8, fontSize: 10.5, color: 'var(--text-tertiary)',
              background: 'none', border: 'none', cursor: 'pointer',
              padding: 0,
            }}
          >
            Remind me later
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
