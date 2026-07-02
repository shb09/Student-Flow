import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiArrowRight, FiX, FiStar, FiSidebar, FiGrid, FiSettings } from 'react-icons/fi';

const TOUR_KEY = 'studentflow_tour_completed';

const steps = [
  {
    icon: <FiStar size={20} />,
    title: 'Welcome to StudentFlow',
    content: "Let's get you familiar with your workspace.",
  },
  {
    icon: <FiSidebar size={20} />,
    title: 'Navigation',
    content: 'Use the sidebar to navigate between Dashboard, Tasks, Attendance, and Profile.',
  },
  {
    icon: <FiGrid size={20} />,
    title: 'Dashboard Overview',
    content: 'Your dashboard shows a summary of your tasks and attendance at a glance.',
  },
  {
    icon: <FiSettings size={20} />,
    title: 'Settings',
    content: 'Toggle dark mode, check notifications, and access your profile from here.',
  },
];

function Particles() {
  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 2 + 1,
    duration: Math.random() * 8 + 6,
    delay: Math.random() * 4,
  }));

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
      {particles.map((p) => (
        <motion.div
          key={p.id}
          style={{
            position: 'absolute',
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.3)',
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0, 0.04, 0],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}

function AmbientGlow() {
  return (
    <motion.div
      style={{
        position: 'absolute',
        width: 500,
        height: 500,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)',
        pointerEvents: 'none',
        zIndex: 0,
      }}
      animate={{
        x: [0, 40, -20, 30, 0],
        y: [0, -30, 40, -20, 0],
      }}
      transition={{
        duration: 20,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    />
  );
}

export default function OnboardingTour() {
  const [visible, setVisible] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const modalRef = useRef(null);
  const [spotlight, setSpotlight] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const completed = localStorage.getItem(TOUR_KEY);
    if (!completed) {
      const timer = setTimeout(() => setVisible(true), 800);
      return () => clearTimeout(timer);
    }
  }, []);

  const dismissTour = useCallback(() => {
    localStorage.setItem(TOUR_KEY, 'true');
    setVisible(false);
  }, []);

  const nextStep = useCallback(() => {
    if (stepIndex < steps.length - 1) {
      setStepIndex(stepIndex + 1);
    } else {
      dismissTour();
    }
  }, [stepIndex, dismissTour]);

  const handleMouseMove = useCallback((e) => {
    if (!modalRef.current) return;
    const rect = modalRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 6;
    setSpotlight({ x, y });
  }, []);

  useEffect(() => {
    if (!visible) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') dismissTour();
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nextStep(); }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [visible, dismissTour, nextStep]);

  const current = steps[stepIndex];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          {/* Backdrop */}
          <motion.div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(0,0,0,0.65)',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            onClick={dismissTour}
          />

          {/* Modal */}
          <motion.div
            ref={modalRef}
            onMouseMove={handleMouseMove}
            style={{
              position: 'relative',
              pointerEvents: 'auto',
              background: 'rgba(8,8,10,0.82)',
              backdropFilter: 'blur(28px)',
              WebkitBackdropFilter: 'blur(28px)',
              borderRadius: 28,
              padding: 36,
              maxWidth: 480,
              width: '90%',
              border: '1px solid rgba(255,255,255,0.06)',
              boxShadow: '0 25px 80px rgba(0,0,0,0.6)',
              overflow: 'hidden',
            }}
            initial={{ opacity: 0, scale: 0.96, filter: 'blur(8px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.97, filter: 'blur(6px)' }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <Particles />
            <AmbientGlow />

            {/* Spotlight overlay */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 28,
                background: `radial-gradient(600px circle at ${50 + spotlight.x}% ${50 + spotlight.y}%, rgba(255,255,255,0.04), transparent 50%)`,
                pointerEvents: 'none',
                zIndex: 1,
              }}
            />

            {/* Liquid glass inner sheen */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '100%',
                background: 'linear-gradient(180deg, rgba(255,255,255,0.04) 0%, transparent 50%, rgba(0,0,0,0.1) 100%)',
                pointerEvents: 'none',
                borderRadius: 28,
                zIndex: 1,
              }}
            />

            <div style={{ position: 'relative', zIndex: 2 }}>
              {/* Close button */}
              <motion.button
                onClick={dismissTour}
                whileHover={{ scale: 1.1, background: 'rgba(255,255,255,0.08)' }}
                whileTap={{ scale: 0.95 }}
                style={{
                  position: 'absolute',
                  top: 16,
                  right: 16,
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'rgba(255,255,255,0.3)',
                  padding: 6,
                  borderRadius: 8,
                  display: 'flex',
                  transition: 'all 0.2s',
                }}
                aria-label="Close tour"
              >
                <FiX size={16} />
              </motion.button>

              {/* Icon */}
              <motion.div
                key={stepIndex}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  y: [0, -4, 0],
                  boxShadow: [
                    '0 0 40px rgba(99,102,241,0.08)',
                    '0 0 60px rgba(99,102,241,0.12)',
                    '0 0 40px rgba(99,102,241,0.08)',
                  ],
                }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{
                  opacity: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
                  scale: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
                  y: { duration: 4, repeat: Infinity, ease: 'easeInOut' },
                  boxShadow: { duration: 4, repeat: Infinity, ease: 'easeInOut' },
                }}
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 20,
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  backdropFilter: 'blur(12px)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'rgba(255,255,255,0.7)',
                  marginBottom: 24,
                }}
              >
                {current.icon}
              </motion.div>

              {/* Title */}
              <motion.h2
                key={`t-${stepIndex}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, delay: 0.05 }}
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                  margin: '0 0 8px',
                  color: 'rgba(255,255,255,0.92)',
                  lineHeight: 1.3,
                }}
              >
                {current.title}
              </motion.h2>

              {/* Description */}
              <motion.p
                key={`d-${stepIndex}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, delay: 0.1 }}
                style={{
                  fontSize: 14,
                  lineHeight: 1.7,
                  color: 'rgba(255,255,255,0.45)',
                  margin: '0 0 28px',
                  maxWidth: 420,
                }}
              >
                {current.content}
              </motion.p>

              {/* Bottom row */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                {/* Animated capsule indicators */}
                <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                  {steps.map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{
                        width: i === stepIndex ? 28 : 8,
                        height: 6,
                        borderRadius: 3,
                        background: i <= stepIndex
                          ? 'rgba(255,255,255,0.6)'
                          : 'rgba(255,255,255,0.12)',
                      }}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                    />
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 10 }}>
                  {/* Skip button - glass border */}
                  <motion.button
                    onClick={dismissTour}
                    whileHover={{ scale: 1.02, background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.15)' }}
                    whileTap={{ scale: 0.98 }}
                    style={{
                      background: 'transparent',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: 10,
                      padding: '10px 20px',
                      fontSize: 13,
                      fontWeight: 500,
                      color: 'rgba(255,255,255,0.35)',
                      cursor: 'pointer',
                      backdropFilter: 'blur(8px)',
                      transition: 'all 0.2s',
                      fontFamily: 'var(--font)',
                    }}
                  >
                    Skip
                  </motion.button>

                  {/* Next button - liquid glass orange gradient */}
                  <motion.button
                    onClick={nextStep}
                    whileHover={{ scale: 1.03, boxShadow: '0 8px 32px rgba(255,140,50,0.25)' }}
                    whileTap={{ scale: 0.98 }}
                    style={{
                      background: 'linear-gradient(135deg, rgba(255,160,60,0.9), rgba(255,100,40,0.85))',
                      border: 'none',
                      borderRadius: 10,
                      padding: '10px 24px',
                      fontSize: 13,
                      fontWeight: 600,
                      color: '#fff',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      boxShadow: '0 4px 20px rgba(255,140,50,0.15)',
                      fontFamily: 'var(--font)',
                    }}
                  >
                    {stepIndex < steps.length - 1 ? 'Next' : 'Finish'}
                    <FiArrowRight size={14} />
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
