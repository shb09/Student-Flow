import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlay, FiPause, FiSkipForward, FiRotateCcw, FiClock, FiTrendingUp, FiList } from 'react-icons/fi';
import GlassInput from '../ui/GlassInput';

const PRESETS = [
  { label: '25/5', focus: 25, break: 5 },
  { label: '50/10', focus: 50, break: 10 },
  { label: '90/20', focus: 90, break: 20 },
];

export default function Pomodoro() {
  const [mode, setMode] = useState('focus');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [preset, setPreset] = useState(PRESETS[0]);
  const [customFocus, setCustomFocus] = useState(25);
  const [customBreak, setCustomBreak] = useState(5);
  const [useCustom, setUseCustom] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [dailyFocus, setDailyFocus] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const intervalRef = useRef(null);

  const focusTime = useCustom ? customFocus : preset.focus;
  const breakTime = useCustom ? customBreak : preset.break;

  useEffect(() => {
    const saved = localStorage.getItem('sf-pomodoro-sessions');
    if (saved) {
      const parsed = JSON.parse(saved);
      setSessions(parsed);
      const today = new Date().toDateString();
      const todaySessions = parsed.filter(s => new Date(s.completedAt).toDateString() === today);
      setDailyFocus(todaySessions.reduce((sum, s) => sum + s.duration, 0));
    }
  }, []);

  useEffect(() => {
    if (isActive) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            const duration = mode === 'focus' ? (useCustom ? customFocus : preset.focus) : (useCustom ? customBreak : preset.break);
            if (mode === 'focus') {
              const session = { type: 'focus', duration, completedAt: new Date().toISOString() };
              const updated = [...sessions, session];
              setSessions(updated);
              localStorage.setItem('sf-pomodoro-sessions', JSON.stringify(updated));
              setDailyFocus(prev => prev + duration);
            }
            setMode(prev => prev === 'focus' ? 'break' : 'focus');
            setIsActive(false);
            return prev;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [isActive, mode]);

  const handleStart = () => { setIsActive(true); };
  const handlePause = () => { setIsActive(false); };
  const handleReset = () => {
    setIsActive(false);
    setTimeLeft(mode === 'focus' ? focusTime * 60 : breakTime * 60);
  };
  const handleSkip = () => {
    setIsActive(false);
    setMode(prev => prev === 'focus' ? 'break' : 'focus');
    setTimeLeft(mode === 'focus' ? breakTime * 60 : focusTime * 60);
  };

  const selectPreset = (p) => {
    setPreset(p);
    setUseCustom(false);
    setIsActive(false);
    setMode('focus');
    setTimeLeft(p.focus * 60);
  };

  const applyCustom = () => {
    setIsActive(false);
    setMode('focus');
    setTimeLeft(customFocus * 60);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setFullscreen(true);
    } else {
      document.exitFullscreen();
      setFullscreen(false);
    }
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progress = mode === 'focus'
    ? 1 - timeLeft / (focusTime * 60)
    : 1 - timeLeft / (breakTime * 60);

  return (
    <motion.div
      className="card"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        textAlign: 'center', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
        position: 'relative', overflow: 'hidden',
      }}
    >
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, var(--primary), var(--highlight))`, transform: `scaleX(${progress})`, transformOrigin: 'left', transition: 'transform 0.3s' }} />

      <div className="flex-between" style={{ marginBottom: 12 }}>
        <h3 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          <FiClock size={12} style={{ marginRight: 6 }} />Focus Mode
        </h3>
        <motion.button className="btn btn-ghost btn-xs" whileTap={{ scale: 0.9 }} onClick={toggleFullscreen}>
          {fullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
        </motion.button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginBottom: 16 }}>
        {PRESETS.map(p => (
          <motion.button
            key={p.label}
            className={`btn btn-xs ${!useCustom && preset.label === p.label ? 'btn-primary' : 'btn-ghost'}`}
            whileTap={{ scale: 0.95 }}
            onClick={() => selectPreset(p)}
          >
            {p.label}
          </motion.button>
        ))}
        <motion.button
          className={`btn btn-xs ${useCustom ? 'btn-primary' : 'btn-ghost'}`}
          whileTap={{ scale: 0.95 }}
          onClick={() => { setUseCustom(true); setIsActive(false); setMode('focus'); }}
        >
          Custom
        </motion.button>
      </div>

      {useCustom && (
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 12 }}>
          <GlassInput type="number" min={1} max={180} placeholder="Focus" value={customFocus} onChange={e => setCustomFocus(Number(e.target.value))} />
          <GlassInput type="number" min={1} max={60} placeholder="Break" value={customBreak} onChange={e => setCustomBreak(Number(e.target.value))} />
          <motion.button className="btn btn-primary btn-xs" whileTap={{ scale: 0.95 }} onClick={applyCustom}>Set</motion.button>
        </div>
      )}

      <div style={{ position: 'relative', width: 160, height: 160, margin: '0 auto 16px' }}>
        <svg width="160" height="160" viewBox="0 0 160 160">
          <circle cx="80" cy="80" r="72" fill="none" stroke="var(--border)" strokeWidth="6" />
          <circle
            cx="80" cy="80" r="72" fill="none"
            stroke={mode === 'focus' ? 'var(--primary)' : 'var(--success)'}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 72}
            strokeDashoffset={2 * Math.PI * 72 * (1 - progress)}
            transform="rotate(-90, 80, 80)"
            style={{ transition: 'stroke-dashoffset 0.3s, stroke 0.3s' }}
          />
        </svg>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
          <div style={{ fontSize: 36, fontWeight: 700, fontVariantNumeric: 'tabular-nums', letterSpacing: '0.02em' }}>
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {mode === 'focus' ? 'Focus' : 'Break'}
          </div>
        </div>
      </div>

      <div className="flex-center" style={{ justifyContent: 'center', gap: 8, marginBottom: 16 }}>
        {!isActive ? (
          <motion.button className="btn btn-primary" whileTap={{ scale: 0.95 }} onClick={handleStart}>
            <FiPlay size={14} /> Start
          </motion.button>
        ) : (
          <motion.button className="btn btn-secondary" whileTap={{ scale: 0.95 }} onClick={handlePause}>
            <FiPause size={14} /> Pause
          </motion.button>
        )}
        <motion.button className="btn btn-ghost" whileTap={{ scale: 0.95 }} onClick={handleReset}>
          <FiRotateCcw size={14} />
        </motion.button>
        <motion.button className="btn btn-ghost" whileTap={{ scale: 0.95 }} onClick={handleSkip}>
          <FiSkipForward size={14} />
        </motion.button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: 24, fontSize: 12, color: 'var(--text-tertiary)' }}>
        <div className="flex-center" style={{ gap: 4 }}><FiTrendingUp size={12} /> Today: {Math.round(dailyFocus)} min</div>
        <div className="flex-center" style={{ gap: 4 }}><FiList size={12} /> Sessions: {sessions.length}</div>
      </div>
    </motion.div>
  );
}
