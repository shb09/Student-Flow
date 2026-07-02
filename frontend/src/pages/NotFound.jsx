import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowLeft } from 'react-icons/fi';

export default function NotFound() {
  return (
    <div className="page-content" style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
      <motion.span
        style={{ fontSize: '4rem', lineHeight: 1, marginBottom: 12, display: 'block' }}
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 3, repeat: Infinity }}
      >
        📚
      </motion.span>
      <motion.h1
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text)', lineHeight: 1.1, marginBottom: 8 }}
      >
        Page not found
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        style={{ color: 'var(--text-tertiary)', marginBottom: 24, maxWidth: 320, fontSize: 14 }}
      >
        This page doesn't exist or has been moved. Let's get you back on track.
      </motion.p>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Link to="/dashboard" className="btn btn-primary btn-lg">
          <FiArrowLeft size={16} /> Back to Dashboard
        </Link>
      </motion.div>
    </div>
  );
}
