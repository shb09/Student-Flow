import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ACTIONS = [
  { id: 'task', label: 'New Task', icon: '📋', path: '/tasks/new', roles: ['student', 'admin'] },
  { id: 'conduct', label: 'Conduct Class', icon: '📚', path: '/academics', roles: ['admin'] },
  { id: 'subject', label: 'Add Subject', icon: '📖', path: '/admin', roles: ['admin'] },
  { id: 'ticket', label: 'Support Ticket', icon: '🎫', path: '/account?tab=feedback', roles: ['student', 'admin'] },
  { id: 'focus', label: 'Start Focus', icon: '🎯', path: '/focus', roles: ['student', 'admin'] },
  { id: 'note', label: 'Quick Note', icon: '📝', action: 'quicknote', roles: ['student', 'admin'] },
];

export default function FAB({ onQuickNote }) {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const clickHandler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false);
    };
    window.addEventListener('keydown', handler);
    window.addEventListener('mousedown', clickHandler);
    return () => {
      window.removeEventListener('keydown', handler);
      window.removeEventListener('mousedown', clickHandler);
    };
  }, [open]);

  const handleClick = (item) => {
    setOpen(false);
    if (item.action === 'quicknote') {
      onQuickNote?.();
    } else if (item.path) {
      if (item.path.includes('?')) {
        const [base, qs] = item.path.split('?');
        const params = new URLSearchParams(qs);
        navigate(`${base}?${params.toString()}`);
      } else {
        navigate(item.path);
      }
    }
  };

  const visibleActions = ACTIONS.filter(a => a.roles.includes(user?.role || 'student'));

  return (
    <div className="fab-container" ref={menuRef}>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fab-radial-menu"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
          >
            {visibleActions.map((item, i) => (
              <motion.button
                key={item.id}
                className="fab-item"
                initial={{ opacity: 0, x: 12, scale: 0.85 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 12, scale: 0.85 }}
                transition={{ delay: i * 0.03 }}
                whileHover={{ scale: 1.06, x: 2 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => handleClick(item)}
                aria-label={item.label}
                title={item.label}
              >
                <span style={{ fontSize: 16 }}>{item.icon}</span>
                <span style={{ fontSize: 11.5, fontWeight: 500 }}>{item.label}</span>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        className="fab-main"
        whileHover={{ scale: 1.08, boxShadow: '0 0 24px var(--primary-glow)' }}
        whileTap={{ scale: 0.92 }}
        onClick={() => setOpen(!open)}
        aria-label={open ? 'Close menu' : 'Quick actions'}
        animate={{ rotate: open ? 135 : 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </motion.button>
    </div>
  );
}
