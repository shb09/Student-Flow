import { useEffect, useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiCheckCircle, FiXCircle } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const PARTICLES = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  y: Math.random() * 100,
  size: Math.random() * 3 + 1.5,
  delay: Math.random() * 8,
  duration: Math.random() * 12 + 10,
}));

export default function VerifyEmail() {
  const { token } = useParams();
  const { verifyEmail } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState('verifying');
  const [message, setMessage] = useState('');
  const spotlightRef = useRef(null);

  useEffect(() => {
    const handleMouse = (e) => {
      if (spotlightRef.current) {
        spotlightRef.current.style.setProperty('--sx', `${e.clientX}px`);
        spotlightRef.current.style.setProperty('--sy', `${e.clientY}px`);
      }
    };
    window.addEventListener('mousemove', handleMouse);
    return () => window.removeEventListener('mousemove', handleMouse);
  }, []);

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('No verification token provided');
      return;
    }
    verifyEmail(token)
      .then((res) => {
        setStatus('success');
        setMessage(res.message || 'Email verified successfully!');
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Verification failed. Link may be invalid or expired.');
      });
  }, [token, verifyEmail]);

  return (
    <div ref={spotlightRef} style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)', position: 'relative', overflow: 'hidden',
    }}>
      {/* Cursor Spotlight */}
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 1,
        background: 'radial-gradient(600px circle at var(--sx, 50%) var(--sy, 50%), rgba(93,168,255,0.04) 0%, transparent 60%)',
      }} />

      {/* Radial gradients */}
      <div style={{
        position: 'absolute', top: '20%', left: '15%', width: 500, height: 500,
        background: 'radial-gradient(circle, rgba(93,168,255,0.06) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', bottom: '15%', right: '10%', width: 400, height: 400,
        background: 'radial-gradient(circle, rgba(147,168,255,0.05) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Particles */}
      {PARTICLES.map((p) => (
        <motion.div
          key={p.id}
          style={{
            position: 'absolute', left: `${p.x}%`, top: `${p.y}%`,
            width: p.size, height: p.size, borderRadius: '50%',
            background: 'rgba(147,168,255,0.2)',
            pointerEvents: 'none',
          }}
          animate={{
            y: [0, -20, 10, -5, 0],
            x: [0, 8, -5, 10, 0],
            opacity: [0.2, 0.5, 0.3, 0.6, 0.2],
          }}
          transition={{
            duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'easeInOut',
          }}
        />
      ))}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        style={{ width: '100%', maxWidth: 600, padding: '0 16px', position: 'relative', zIndex: 2 }}
      >
        <motion.div
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            background: 'rgba(10,15,35,0.45)',
            backdropFilter: 'blur(35px)',
            WebkitBackdropFilter: 'blur(35px)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 32,
            padding: 50,
            boxShadow: '0 30px 80px rgba(0,0,0,0.45)',
            position: 'relative',
            overflow: 'hidden',
            textAlign: 'center',
          }}
        >
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: '100%',
            background: 'radial-gradient(circle at top, rgba(93,168,255,0.12) 0%, transparent 60%)',
            pointerEvents: 'none',
          }} />

          <div style={{ position: 'relative', zIndex: 1 }}>
            {status === 'verifying' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  style={{
                    width: 52, height: 52, borderRadius: '50%', margin: '0 auto 24px',
                    border: '3px solid rgba(255,255,255,0.08)',
                    borderTopColor: 'rgba(147,168,255,0.7)',
                  }}
                />
                <h1 style={{
                  fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em',
                  margin: 0,
                }}>
                  Verifying your email
                </h1>
                <p style={{
                  fontSize: 15, color: 'rgba(255,255,255,0.55)',
                  marginTop: 12, fontWeight: 450,
                }}>
                  Please wait a moment.
                </p>
              </motion.div>
            )}

            {status === 'success' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 140, damping: 20 }}
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.1 }}
                  style={{
                    width: 72, height: 72, borderRadius: '50%', margin: '0 auto 24px',
                    background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 8px 32px rgba(34,197,94,0.3)',
                  }}
                >
                  <FiCheckCircle size={32} color="white" />
                </motion.div>
                <h1 style={{
                  fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em',
                  margin: 0,
                }}>
                  Email Verified!
                </h1>
                <p style={{
                  fontSize: 15, color: 'rgba(255,255,255,0.55)',
                  margin: '12px 0 28px', fontWeight: 450,
                }}>
                  {message}
                </p>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/login')}
                  style={{
                    height: 48, borderRadius: 18, border: 'none', padding: '0 36px',
                    background: 'linear-gradient(135deg, #7db1ff, #6ea8ff, #93c5fd)',
                    color: 'white', fontSize: 14, fontWeight: 600, cursor: 'pointer',
                    fontFamily: 'var(--font)', boxShadow: '0 4px 24px rgba(93,168,255,0.2)',
                  }}
                >
                  Go to Login
                </motion.button>
              </motion.div>
            )}

            {status === 'error' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 140, damping: 20 }}
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.1 }}
                  style={{
                    width: 72, height: 72, borderRadius: '50%', margin: '0 auto 24px',
                    background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 8px 32px rgba(239,68,68,0.3)',
                  }}
                >
                  <FiXCircle size={32} color="white" />
                </motion.div>
                <h1 style={{
                  fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em',
                  margin: 0,
                }}>
                  Verification Failed
                </h1>
                <p style={{
                  fontSize: 15, color: 'rgba(255,255,255,0.55)',
                  margin: '12px 0 24px', fontWeight: 450,
                }}>
                  {message}
                </p>
                <Link to="/login" style={{
                  color: 'rgba(147,168,255,0.8)', fontSize: 14, fontWeight: 600,
                  textDecoration: 'none', transition: 'color 0.2s',
                }}>
                  Back to Login
                </Link>
              </motion.div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
