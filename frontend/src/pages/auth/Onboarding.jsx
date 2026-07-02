import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiArrowRight, FiCheckCircle, FiAlertCircle, FiInfo } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import AmbientBackground from '../../components/common/AmbientBackground';
import GlassInput from '../../components/ui/GlassInput';

const BRANCH_CODES = {
  EG: 'Information Technology',
  CS: 'Computer Science',
  AI: 'CSE-AI',
  DS: 'CSE-DS',
  EC: 'ECE',
  EE: 'EEE',
  ME: 'Mechanical',
  CV: 'Civil',
};

function RollNumberField({ value, onChange, error, parsed }) {
  return (
    <div className="form-group" style={{ marginBottom: 0 }}>
      <label style={{ fontSize: 12, fontWeight: 600, marginBottom: 6, display: 'block', color: 'var(--text-secondary)' }}>
        Roll Number
      </label>
      <div style={{ position: 'relative' }}>
        <GlassInput
          type="text"
          label="Roll Number"
          value={value}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          autoFocus
          style={{
            fontSize: 15, padding: '14px 16px', letterSpacing: 2,
            borderColor: error ? 'var(--danger)' : parsed ? 'var(--success)' : 'var(--border)',
            fontFamily: 'monospace',
          }}
        />
        {value && value.length >= 4 && (
          <div style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)' }}>
            {parsed ? (
              <FiCheckCircle size={18} color="var(--success)" />
            ) : error ? (
              <FiAlertCircle size={18} color="var(--danger)" />
            ) : null}
          </div>
        )}
      </div>
      {error && <p style={{ fontSize: 11.5, color: 'var(--danger)', marginTop: 6, display: 'flex', alignItems: 'center', gap: 4 }}><FiInfo size={12} /> {error}</p>}
      {parsed && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginTop: 10, padding: 12, borderRadius: 'var(--radius-sm)', background: 'var(--success-bg)', border: '1px solid var(--success)', fontSize: 12 }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 20px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Batch</span><span style={{ fontWeight: 600 }}>{parsed.batch}</span>
            <span style={{ color: 'var(--text-secondary)' }}>Branch</span><span style={{ fontWeight: 600 }}>{parsed.branchName}</span>
            <span style={{ color: 'var(--text-secondary)' }}>Year</span><span style={{ fontWeight: 600 }}>{parsed.yearLabel}</span>
            <span style={{ color: 'var(--text-secondary)' }}>Section</span><span style={{ fontWeight: 600 }}>{parsed.section}</span>
          </div>
        </motion.div>
      )}
    </div>
  );
}

export default function Onboarding() {
  const { user, completeProfile } = useAuth();
  const navigate = useNavigate();
  const [rollNumber, setRollNumber] = useState('');
  const [error, setError] = useState('');
  const [parsed, setParsed] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(1);

  useEffect(() => {
    if (!user) {
      navigate('/login', { replace: true });
      return;
    }
    if (user.profileComplete) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    if (!rollNumber) {
      setError('');
      setParsed(null);
      return;
    }
    const match = rollNumber.toUpperCase().match(/^(\d{2})([A-Z]{2})(\d{3})([A-E])(\d{2})$/);
    if (!match) {
      setError('Invalid roll number format');
      setParsed(null);
      return;
    }
    const [, batchCode, branchCode, , section, serial] = match;
    const batch = 2000 + parseInt(batchCode);
    const currentYear = new Date().getFullYear();
    const yearOfStudy = currentYear - batch + 1;
    const yearLabels = ['1st Year', '2nd Year', '3rd Year', '4th Year'];
    const yearLabel = yearOfStudy >= 1 && yearOfStudy <= 4 ? yearLabels[yearOfStudy - 1] : null;
    const branchName = BRANCH_CODES[branchCode];

    if (!branchName) {
      setError(`Unrecognized branch code "${branchCode}"`);
      setParsed(null);
      return;
    }
    if (!yearLabel) {
      setError('Could not determine year from roll number');
      setParsed(null);
      return;
    }

    setError('');
    setParsed({ batch, branchName, yearLabel, section, batchCode, branchCode, serial });
  }, [rollNumber]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!parsed) {
      toast.error('Please enter a valid roll number');
      return;
    }
    setSubmitting(true);
    try {
      const res = await completeProfile(rollNumber);
      if (res.success) {
        toast.success('Profile completed! Welcome to StudentFlow.');
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to complete profile');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)', position: 'relative', overflow: 'hidden',
    }}>
      <AmbientBackground />
      <div style={{
        position: 'absolute', top: '50%', left: '50%', width: 700, height: 700,
        transform: 'translate(-50%, -50%)',
        background: 'radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', top: '30%', right: '10%', width: 400, height: 400,
        background: 'radial-gradient(circle, rgba(45,159,110,0.06) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', bottom: '20%', left: '5%', width: 300, height: 300,
        background: 'radial-gradient(circle, rgba(99,102,241,0.05) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        className="card"
        style={{
          width: '100%', maxWidth: 460, padding: 0, overflow: 'hidden', position: 'relative',
          backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)',
          border: '1px solid var(--edge-light)',
          boxShadow: 'var(--shadow-glow), 0 24px 80px rgba(0,0,0,0.5)',
        }}
      >
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: '100%',
          background: 'linear-gradient(180deg, rgba(255,255,255,0.03) 0%, transparent 40%)',
          pointerEvents: 'none', borderRadius: 'inherit',
        }} />

        <div style={{ padding: '36px 32px 28px', position: 'relative', zIndex: 1 }}>
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.15, type: 'spring', stiffness: 300, damping: 20 }}
            style={{
              width: 56, height: 56, borderRadius: 16, margin: '0 auto 20px',
              background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 8px 32px rgba(99,102,241,0.3)',
            }}
          >
            <FiCheckCircle size={24} color="white" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            style={{ fontSize: 22, fontWeight: 700, textAlign: 'center', marginBottom: 6, letterSpacing: '-0.02em' }}
          >
            Complete Your Profile
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            style={{ fontSize: 13, color: 'var(--text-tertiary)', textAlign: 'center', marginBottom: 28, lineHeight: 1.5 }}
          >
            Welcome{user?.name ? `, ${user.name}` : ''}! Enter your academic details to get started.
          </motion.p>

          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 28 }}>
            {[1, 2].map((s) => (
              <motion.div
                key={s}
                animate={{ scale: step === s ? 1 : 0.8, opacity: step === s ? 1 : 0.3 }}
                style={{
                  width: 8, height: 8, borderRadius: '50%',
                  background: step === s ? 'var(--primary)' : 'var(--text-tertiary)',
                }}
              />
            ))}
          </div>

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                <form onSubmit={(e) => { e.preventDefault(); if (parsed) setStep(2); }}>
                  <RollNumberField value={rollNumber} onChange={setRollNumber} error={error} parsed={parsed} />
                  <motion.button
                    type="submit"
                    className="btn btn-primary"
                    whileTap={{ scale: 0.97 }}
                    disabled={!parsed || !!error}
                    style={{
                      width: '100%', marginTop: 24, padding: '14px', fontSize: 14, fontWeight: 600,
                      opacity: !parsed || error ? 0.5 : 1,
                      cursor: !parsed || error ? 'not-allowed' : 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    }}
                  >
                    Continue <FiArrowRight size={16} />
                  </motion.button>
                </form>
              </motion.div>
            )}
            {step === 2 && parsed && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                <div style={{
                  padding: 20, borderRadius: 'var(--radius-md)',
                  background: 'var(--surface)', border: '1px solid var(--border)',
                  marginBottom: 20,
                }}>
                  <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 14, color: 'var(--text-secondary)' }}>Review Your Details</h3>
                  {[
                    ['Roll Number', rollNumber],
                    ['Batch', String(parsed.batch)],
                    ['Branch', parsed.branchName],
                    ['Year', parsed.yearLabel],
                    ['Section', parsed.section],
                    ['Serial No.', parsed.serial],
                  ].map(([label, val]) => (
                    <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                      <span style={{ color: 'var(--text-tertiary)' }}>{label}</span>
                      <span style={{ fontWeight: 600 }}>{val}</span>
                    </div>
                  ))}
                </div>

                <motion.button
                  className="btn btn-primary"
                  whileTap={{ scale: 0.97 }}
                  onClick={handleSubmit}
                  disabled={submitting}
                  style={{
                    width: '100%', padding: '14px', fontSize: 14, fontWeight: 600,
                    opacity: submitting ? 0.6 : 1,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  }}
                >
                  {submitting ? (
                    <span style={{ width: 18, height: 18, borderRadius: '50%', border: '2px solid white', borderTopColor: 'transparent', animation: 'spin 0.6s linear infinite', display: 'inline-block' }} />
                  ) : (
                    <><FiCheckCircle size={16} /> Complete Profile</>
                  )}
                </motion.button>

                <motion.button
                  className="btn btn-ghost"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setStep(1)}
                  style={{ width: '100%', marginTop: 8, padding: '10px', fontSize: 12, color: 'var(--text-tertiary)' }}
                >
                  Back to edit
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
