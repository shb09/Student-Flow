import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { FiX } from 'react-icons/fi';

const STORAGE_KEY = 'sf_quicknote';

export default function QuickNotes({ open, onClose }) {
  const [text, setText] = useState(() => {
    return localStorage.getItem(STORAGE_KEY) || '';
  });
  const textareaRef = useRef(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => textareaRef.current?.focus(), 100);
    }
  }, [open]);

  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, text);
    }, 400);
    return () => clearTimeout(timer);
  }, [text]);

  if (!open) return null;

  return (
    <motion.div
      className="quick-note"
      initial={{ opacity: 0, y: 10, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.96 }}
      transition={{ duration: 0.18 }}
      style={{
        position: 'fixed',
        bottom: 84,
        right: 24,
        width: 260,
        zIndex: 85,
        boxShadow: 'var(--shadow-lg)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <span style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Note
        </span>
        <button
          onClick={onClose}
          style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', padding: 2, display: 'flex' }}
          aria-label="Close quick note"
        >
          <FiX size={12} />
        </button>
      </div>
      <textarea
        ref={textareaRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write something..."
        aria-label="Quick note"
        style={{ fontSize: 12.5, minHeight: 50, lineHeight: 1.6 }}
      />
    </motion.div>
  );
}
