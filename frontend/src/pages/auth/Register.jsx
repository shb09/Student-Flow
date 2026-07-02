import { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight, FiCheckCircle } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const PARTICLES = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  y: Math.random() * 100,
  size: Math.random() * 3 + 1.5,
  delay: Math.random() * 8,
  duration: Math.random() * 12 + 10,
}));

function AuthInput({ icon, label, showToggle, isVisible, onToggle, ...props }) {
  const [focused, setFocused] = useState(false);
  const [filled, setFilled] = useState(false);
  const floating = focused || filled;

  const handleChange = (e) => {
    setFilled(!!e.target.value);
    props.onChange?.(e);
  };

  return (
    <div style={{ position: 'relative', height: 56 }}>
      <div style={{
        position: 'absolute', left: 18, top: 28, transform: 'translateY(-50%)',
        zIndex: 2, pointerEvents: 'none',
        color: floating ? 'rgba(147,168,255,0.7)' : 'rgba(255,255,255,0.2)',
        transition: 'color 0.25s ease',
      }}>
        {icon}
      </div>
      <motion.label
        style={{
          position: 'absolute', left: 50, top: 28, zIndex: 2, pointerEvents: 'none',
          transformOrigin: 'left center',
          color: floating ? 'rgba(147,168,255,0.75)' : 'rgba(255,255,255,0.3)',
          fontWeight: 500, fontSize: 14,
        }}
        animate={{
          y: floating ? -14 : 0,
          scale: floating ? 0.78 : 1,
        }}
        transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        {label}
      </motion.label>
      <input
        {...props}
        onChange={handleChange}
        onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
        onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
        style={{
          width: '100%', height: 56, borderRadius: 20, outline: 'none',
          paddingRight: showToggle ? 44 : 16,
          border: focused
            ? '1px solid rgba(147,168,255,0.55)'
            : '1px solid rgba(255,255,255,0.07)',
          background: focused
            ? 'rgba(255,255,255,0.05)'
            : 'rgba(255,255,255,0.03)',
          boxShadow: focused
            ? '0 0 40px rgba(93,168,255,0.1), 0 0 0 1px rgba(147,168,255,0.1)'
            : 'none',
          padding: '22px 16px 6px 50px',
          fontFamily: 'var(--font, -apple-system, BlinkMacSystemFont, sans-serif)',
          fontSize: 14.5, color: 'white', caretColor: 'rgba(147,168,255,0.8)',
          transition: 'all 0.25s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
          transform: focused ? 'translateY(-1px)' : 'translateY(0)',
        }}
      />
      {showToggle && (
        <button
          type="button"
          onClick={onToggle}
          tabIndex={-1}
          aria-label={isVisible ? 'Hide password' : 'Show password'}
          style={{
            position: 'absolute', right: 14, top: 28, transform: 'translateY(-50%)',
            background: 'none', border: 'none', cursor: 'pointer', padding: 4, zIndex: 2,
            color: floating ? 'rgba(147,168,255,0.55)' : 'rgba(255,255,255,0.2)',
            transition: 'color 0.25s ease',
          }}
        >
          {isVisible ? <FiEyeOff size={17} /> : <FiEye size={17} />}
        </button>
      )}
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  );
}

function PasswordStrength({ password }) {
  const strength = useMemo(() => {
    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  }, [password]);

  const labels = ['Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
  const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#22c55e'];
  const pct = (strength / 5) * 100;

  if (!password) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ marginTop: 8 }}
    >
      <div style={{ display: 'flex', gap: 3, marginBottom: 3 }}>
        {[1, 2, 3, 4, 5].map((i) => (
          <motion.div
            key={i}
            style={{
              flex: 1, height: 3, borderRadius: 2,
              background: i <= strength ? colors[strength - 1] : 'rgba(255,255,255,0.06)',
            }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: i * 0.03, type: 'spring', stiffness: 300, damping: 20 }}
          />
        ))}
      </div>
      <span style={{ fontSize: 10.5, color: colors[strength - 1] || 'rgba(255,255,255,0.3)', fontWeight: 600 }}>
        {labels[strength - 1] || ''}
      </span>
    </motion.div>
  );
}

function RegistrationSuccess({ email }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 120, damping: 20 }}
      style={{ textAlign: 'center' }}
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 15 }}
        style={{
          width: 72, height: 72, borderRadius: '50%', margin: '0 auto 24px',
          background: 'linear-gradient(135deg, #22c55e, #16a34a)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 8px 32px rgba(34,197,94,0.3)',
        }}
      >
        <FiCheckCircle size={32} color="white" />
      </motion.div>
      <h2 style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em', margin: 0 }}>
        Account Created!
      </h2>
      <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.55)', lineHeight: 1.6, marginTop: 12 }}>
        We've sent a verification email to<br />
        <strong style={{ color: 'rgba(255,255,255,0.8)' }}>{email}</strong>
      </p>
      <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', lineHeight: 1.5, margin: '12px 0 28px' }}>
        Please check your inbox and click the verification link.
      </p>
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => window.location.href = '/login'}
        style={{
          height: 48, borderRadius: 18, border: 'none', padding: '0 36px',
          background: 'linear-gradient(135deg, #7db1ff, #6ea8ff, #93c5fd)',
          color: 'white', fontSize: 14, fontWeight: 600, cursor: 'pointer',
          fontFamily: 'var(--font)', boxShadow: '0 4px 24px rgba(93,168,255,0.25)',
        }}
      >
        Go to Login
      </motion.button>
    </motion.div>
  );
}

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [registered, setRegistered] = useState(false);
  const { register, googleLogin, user } = useAuth();
  const navigate = useNavigate();
  const spotlightRef = useRef(null);

  useEffect(() => {
    if (user) {
      if (!user.profileComplete) {
        navigate('/onboarding', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [user, navigate]);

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

  if (user) return null;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setSubmitting(true);
    try {
      await register(form.name, form.email, form.password);
      setRegistered(true);
      toast.success('Account created! Check your email for verification.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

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
      <div style={{
        position: 'absolute', top: '60%', left: '5%', width: 300, height: 300,
        background: 'radial-gradient(circle, rgba(99,102,241,0.04) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Floating Particles */}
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
            duration: p.duration, delay: p.delay, repeat: Infinity,
            ease: 'easeInOut',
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
            padding: 42,
            boxShadow: '0 30px 80px rgba(0,0,0,0.45)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: '100%',
            background: 'radial-gradient(circle at top, rgba(93,168,255,0.12) 0%, transparent 60%)',
            pointerEvents: 'none',
          }} />

          <div style={{ position: 'relative', zIndex: 1 }}>
            <AnimatePresence mode="wait">
              {registered ? (
                <motion.div key="success">
                  <RegistrationSuccess email={form.email} />
                </motion.div>
              ) : (
                <motion.div
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <motion.h1
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1, duration: 0.5 }}
                    style={{
                      fontSize: 52, fontWeight: 800, letterSpacing: '-0.03em',
                      margin: 0, lineHeight: 1.05,
                    }}
                  >
                    Create Account
                  </motion.h1>
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15, duration: 0.5 }}
                    style={{
                      fontSize: 17, color: 'rgba(255,255,255,0.55)',
                      margin: '12px 0 0', fontWeight: 450,
                    }}
                  >
                    Start your journey with StudentFlow
                  </motion.p>

                  {/* Google Button */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.5 }}
                    style={{ marginTop: 28 }}
                  >
                    <motion.button
                      onClick={googleLogin}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      style={{
                        width: '100%', height: 48, borderRadius: 18,
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(255,255,255,0.06)',
                        color: 'rgba(255,255,255,0.7)', fontSize: 14, fontWeight: 550,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                        cursor: 'pointer', fontFamily: 'var(--font)',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <GoogleIcon />
                      Continue with Google
                    </motion.button>
                  </motion.div>

                  {/* OR Divider */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.25, duration: 0.5 }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 14,
                      marginTop: 24,
                    }}
                  >
                    <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
                    <span style={{
                      fontSize: 11, color: 'rgba(255,255,255,0.25)',
                      fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em',
                    }}>
                      or
                    </span>
                    <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
                  </motion.div>

                  {/* Form */}
                  <form onSubmit={handleSubmit} style={{ marginTop: 24 }}>
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3, duration: 0.5 }}
                    >
                      <AuthInput
                        icon={<FiUser size={17} />}
                        label="Full Name"
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        autoComplete="name"
                        required
                      />
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.33, duration: 0.5 }}
                      style={{ marginTop: 18 }}
                    >
                      <AuthInput
                        icon={<FiMail size={17} />}
                        label="Email Address"
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        autoComplete="email"
                        required
                      />
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.36, duration: 0.5 }}
                      style={{ marginTop: 18 }}
                    >
                      <AuthInput
                        icon={<FiLock size={17} />}
                        label="Password"
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        value={form.password}
                        onChange={handleChange}
                        autoComplete="new-password"
                        required
                        minLength={6}
                        showToggle
                        isVisible={showPassword}
                        onToggle={() => setShowPassword(!showPassword)}
                      />
                      <PasswordStrength password={form.password} />
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4, duration: 0.5 }}
                      style={{ marginTop: 24 }}
                    >
                      <motion.button
                        type="submit"
                        disabled={submitting}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        style={{
                          width: '100%', height: 56, borderRadius: 20, border: 'none',
                          background: 'linear-gradient(135deg, #7db1ff, #6ea8ff, #93c5fd)',
                          color: 'white', fontSize: 15, fontWeight: 600,
                          cursor: submitting ? 'not-allowed' : 'pointer',
                          opacity: submitting ? 0.5 : 1,
                          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                          fontFamily: 'var(--font)',
                          boxShadow: '0 4px 24px rgba(93,168,255,0.25)',
                          position: 'relative', overflow: 'hidden',
                        }}
                      >
                        <div style={{
                          position: 'absolute', inset: 0, pointerEvents: 'none',
                          background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent)',
                          backgroundSize: '200% 100%',
                          opacity: 0.7,
                          animation: submitting ? 'none' : 'shimmer 2.5s ease-in-out infinite',
                        }} />
                        {submitting ? (
                          <span style={{
                            width: 18, height: 18, borderRadius: '50%',
                            border: '2px solid white', borderTopColor: 'transparent',
                            animation: 'spin 0.6s linear infinite', display: 'inline-block',
                          }} />
                        ) : (
                          <><FiArrowRight size={17} /> Create Account</>
                        )}
                      </motion.button>
                    </motion.div>
                  </form>

                  {/* Footer */}
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.45, duration: 0.5 }}
                    style={{
                      fontSize: 13.5, textAlign: 'center',
                      color: 'rgba(255,255,255,0.35)',
                      marginTop: 18,
                    }}
                  >
                    Already have an account?{' '}
                    <Link to="/login" style={{
                      color: 'rgba(147,168,255,0.8)', fontWeight: 600,
                      textDecoration: 'none', transition: 'color 0.2s',
                    }}>
                      Sign In
                    </Link>
                  </motion.p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
