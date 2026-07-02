import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CountUp from 'react-countup';
import toast from 'react-hot-toast';
import {
  FiPlay, FiPause, FiSkipForward, FiRotateCcw, FiSettings,
  FiMaximize2, FiMinimize2, FiVolume2, FiVolumeX,
  FiBarChart2, FiClock, FiTarget, FiTrendingUp,
} from 'react-icons/fi';
import GlassInput from '../../components/ui/GlassInput';

const PRESETS = [
  { label: '25/5', focus: 25, break: 5, icon: '🍅' },
  { label: '50/10', focus: 50, break: 10, icon: '📚' },
  { label: '90/20', focus: 90, break: 20, icon: '🚀' },
  { label: 'Custom', focus: 25, break: 5, icon: '⚙️' },
];

const SOUNDS = [
  { key: 'rain', label: 'Rain', icon: '🌧️', url: '' },
  { key: 'cafe', label: 'Cafe', icon: '☕', url: '' },
  { key: 'forest', label: 'Forest', icon: '🌲', url: '' },
  { key: 'whiteNoise', label: 'White Noise', icon: '📡', url: '' },
  { key: 'ocean', label: 'Ocean', icon: '🌊', url: '' },
];

const TICK = 0.1;

function CircularProgress({ progress, size = 260, strokeWidth = 8, color = 'var(--primary)' }) {
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - progress * circumference;
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--bg-tertiary)" strokeWidth={strokeWidth} />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={strokeWidth}
        strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 0.3s ease, stroke 0.3s ease' }}
      />
    </svg>
  );
}

export default function PomodoroPage() {
  const [mode, setMode] = useState('focus');
  const [preset, setPreset] = useState(PRESETS[0]);
  const [focusMins, setFocusMins] = useState(preset.focus);
  const [breakMins, setBreakMins] = useState(preset.break);
  const [timeLeft, setTimeLeft] = useState(preset.focus * 60);
  const [running, setRunning] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activeSound, setActiveSound] = useState(null);
  const [customFocus, setCustomFocus] = useState(25);
  const [customBreak, setCustomBreak] = useState(5);
  const [stats, setStats] = useState(() => {
    const saved = localStorage.getItem('pomodoro-stats');
    return saved ? JSON.parse(saved) : { sessions: 0, focusedMinutes: 0, dailyStreak: 0, lastDate: null, weeklySessions: 0, monthlySessions: 0 };
  });

  const intervalRef = useRef(null);
  const audioCtxRef = useRef(null);

  const totalTime = mode === 'focus' ? focusMins * 60 : breakMins * 60;
  const progress = totalTime > 0 ? 1 - timeLeft / totalTime : 0;

  useEffect(() => {
    if (preset.key === 'Custom') {
      setFocusMins(customFocus);
      setBreakMins(customBreak);
    } else {
      setFocusMins(preset.focus);
      setBreakMins(preset.break);
    }
  }, [preset, customFocus, customBreak]);

  useEffect(() => {
    setTimeLeft(mode === 'focus' ? focusMins * 60 : breakMins * 60);
  }, [mode, focusMins, breakMins]);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= TICK) {
            clearInterval(intervalRef.current);
            if (mode === 'focus') {
              const now = new Date();
              const today = now.toISOString().slice(0, 10);
              setStats(prev => {
                const newStats = {
                  ...prev,
                  sessions: prev.sessions + 1,
                  focusedMinutes: prev.focusedMinutes + focusMins,
                  lastDate: today,
                  dailyStreak: prev.lastDate === today ? prev.dailyStreak + 1 : 1,
                  weeklySessions: prev.weeklySessions + 1,
                  monthlySessions: prev.monthlySessions + 1,
                };
                localStorage.setItem('pomodoro-stats', JSON.stringify(newStats));
                return newStats;
              });
              toast.success('Focus session complete! Time for a break.');
            }
            setMode(prev => prev === 'focus' ? 'break' : 'focus');
            setRunning(false);
            return 0;
          }
          return prev - TICK;
        });
      }, TICK * 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [running, mode, focusMins]);

  const toggleTimer = () => setRunning(prev => !prev);

  const resetTimer = () => {
    setRunning(false);
    setTimeLeft(mode === 'focus' ? focusMins * 60 : breakMins * 60);
  };

  const skipPhase = () => {
    setRunning(false);
    setMode(prev => prev === 'focus' ? 'break' : 'focus');
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setFullscreen(true);
    } else {
      document.exitFullscreen();
      setFullscreen(false);
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handlePresetSelect = (p) => {
    setRunning(false);
    setPreset(p);
    if (p.key === 'Custom') setShowSettings(true);
  };

  const handleCustomStart = () => {
    setFocusMins(customFocus);
    setBreakMins(customBreak);
    setPreset(PRESETS[3]);
    setShowSettings(false);
  };

  useEffect(() => {
    const handler = (e) => {
      if (e.key === ' ' && e.target === document.body) {
        e.preventDefault();
        toggleTimer();
      }
      if (e.key === 'r' || e.key === 'R') resetTimer();
      if (e.key === 'f' || e.key === 'F') toggleFullscreen();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const timerColor = mode === 'focus' ? 'var(--primary)' : 'var(--success)';
  const timerLabel = mode === 'focus' ? 'Focus' : 'Break';

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: 800, margin: '0 auto' }}>
      <div className="page-header">
        <h1 style={{ fontSize: 'var(--heading)', fontWeight: 700, letterSpacing: '-0.02em' }}>🍅 Pomodoro</h1>
        <p className="text-muted" style={{ fontSize: 13 }}>Focus. Break. Repeat.</p>
      </div>

      {/* Stats Bar */}
      <motion.div
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}
      >
        {[
          { label: 'Today\'s Sessions', value: stats.dailyStreak, icon: <FiTarget size={14} /> },
          { label: 'Weekly', value: stats.weeklySessions, icon: <FiBarChart2 size={14} /> },
          { label: 'Monthly', value: stats.monthlySessions, icon: <FiTrendingUp size={14} /> },
          { label: 'Min Focused', value: stats.focusedMinutes, icon: <FiClock size={14} /> },
        ].map((s, i) => (
          <motion.div
            key={s.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.04 }}
            style={{
              flex: 1, padding: '12px 16px', borderRadius: 'var(--radius-md)',
              background: 'var(--bg-tertiary)', border: '1px solid var(--border)',
              minWidth: 120,
            }}
          >
            <div style={{ fontSize: 10.5, color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4 }}>
              {s.icon} {s.label}
            </div>
            <div style={{ fontSize: 20, fontWeight: 700 }}>
              <CountUp end={s.value} duration={1} separator="," />
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Presets */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
        style={{ display: 'flex', gap: 8, marginBottom: 24, justifyContent: 'center', flexWrap: 'wrap' }}
      >
        {PRESETS.map((p) => (
          <motion.button
            key={p.label}
            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
            onClick={() => handlePresetSelect(p)}
            className={`btn ${preset.label === p.label ? 'btn-primary' : 'btn-ghost'} btn-sm`}
            style={{ minWidth: 80 }}
          >
            {p.icon} {p.label}
          </motion.button>
        ))}
      </motion.div>

      {/* Timer */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, type: 'spring', stiffness: 120, damping: 16 }}
        style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          padding: '32px 24px', borderRadius: 'var(--radius-xl)',
          background: 'var(--surface)', border: '1px solid var(--border)',
          backdropFilter: 'blur(20px)',
          position: 'relative',
        }}
      >
        <div style={{ position: 'relative', width: 260, height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CircularProgress progress={progress} size={260} color={timerColor} />
          <div style={{ position: 'absolute', textAlign: 'center' }}>
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              style={{ fontSize: 11, fontWeight: 600, color: timerColor, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}
            >
              {timerLabel}
            </motion.div>
            <div style={{ fontSize: 56, fontWeight: 700, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>
              {formatTime(timeLeft)}
            </div>
            <div style={{ fontSize: 10.5, color: 'var(--text-tertiary)', marginTop: 4 }}>
              {mode === 'focus' ? `${focusMins} min focus` : `${breakMins} min break`}
            </div>
          </div>
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', gap: 12, marginTop: 24, alignItems: 'center' }}>
          <motion.button
            whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}
            className="btn btn-ghost" style={{ width: 44, height: 44, borderRadius: '50%', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            onClick={resetTimer} title="Reset (R)"
          >
            <FiRotateCcw size={16} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}
            className={`btn ${running ? 'btn-outline' : 'btn-primary'}`}
            style={{ width: 56, height: 56, borderRadius: '50%', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            onClick={toggleTimer}
          >
            {running ? <FiPause size={22} /> : <FiPlay size={22} style={{ marginLeft: 3 }} />}
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}
            className="btn btn-ghost" style={{ width: 44, height: 44, borderRadius: '50%', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            onClick={skipPhase} title="Skip (S)"
          >
            <FiSkipForward size={16} />
          </motion.button>
        </div>

        {/* Bottom Controls */}
        <div style={{ display: 'flex', gap: 8, marginTop: 16, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
            className="btn btn-ghost btn-xs" onClick={() => setShowSettings(!showSettings)}>
            <FiSettings size={12} /> Settings
          </motion.button>
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
            className="btn btn-ghost btn-xs" onClick={toggleFullscreen}>
            {fullscreen ? <FiMinimize2 size={12} /> : <FiMaximize2 size={12} />} {fullscreen ? 'Exit' : 'Fullscreen'}
          </motion.button>
        </div>
      </motion.div>

      {/* Ambient Sounds */}
      <motion.div
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="card" style={{ marginTop: 16 }}
      >
        <div className="flex-between" style={{ marginBottom: 12 }}>
          <h3 style={{ fontSize: 'var(--card-title)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
            <FiVolume2 size={14} /> Ambient Sounds
          </h3>
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
            className="btn btn-ghost btn-xs"
            onClick={() => setSoundEnabled(!soundEnabled)}
          >
            {soundEnabled ? <FiVolume2 size={12} /> : <FiVolumeX size={12} />} {soundEnabled ? 'Mute' : 'Unmute'}
          </motion.button>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {SOUNDS.map((s) => (
            <motion.button
              key={s.key}
              whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
              onClick={() => setActiveSound(activeSound === s.key ? null : s.key)}
              className={`btn ${activeSound === s.key ? 'btn-primary' : 'btn-ghost'} btn-sm`}
            >
              {s.icon} {s.label}
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(6px)', zIndex: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
            onClick={() => setShowSettings(false)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.92, opacity: 0 }}
              className="card" style={{ maxWidth: 360, width: '100%' }}
              onClick={e => e.stopPropagation()}
            >
              <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>Custom Timer</h3>
              <GlassInput type="number" label="Focus (minutes)" min={1} max={180} value={customFocus} onChange={e => setCustomFocus(parseInt(e.target.value) || 25)} />
              <GlassInput type="number" label="Break (minutes)" min={1} max={60} value={customBreak} onChange={e => setCustomBreak(parseInt(e.target.value) || 5)} />
              <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                <motion.button className="btn btn-primary" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleCustomStart}>
                  Start Custom
                </motion.button>
                <motion.button className="btn btn-ghost" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => setShowSettings(false)}>
                  Cancel
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="text-muted text-xs" style={{ textAlign: 'center', marginTop: 12 }}>
        Space = Play/Pause · R = Reset · F = Fullscreen
      </p>
    </motion.div>
  );
}
