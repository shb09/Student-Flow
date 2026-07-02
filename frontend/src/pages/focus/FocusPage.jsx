import { useState, useEffect, useRef, useMemo, useCallback, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  FiPlay, FiPause, FiSkipForward, FiRotateCcw, FiMaximize2, FiMinimize2,
  FiSettings, FiVolume2, FiBarChart2, FiImage, FiX, FiTrash2,
  FiChevronRight, FiChevronLeft, FiCircle, FiVolume1, FiVolumeX,
} from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const SCENES = [
  { name: 'Morning', gradient: 'linear-gradient(135deg, #f97316, #fbbf24, #fef3c7)', accent: '#fbbf24', icon: '🌅', weather: 'Clear', temp: 22 },
  { name: 'Evening', gradient: 'linear-gradient(135deg, #7c2d12, #c2410c, #f59e0b)', accent: '#f97316', icon: '🌆', weather: 'Partly Cloudy', temp: 18 },
  { name: 'Night', gradient: 'linear-gradient(135deg, #020617, #1e1b4b, #312e81)', accent: '#818cf8', icon: '🌙', weather: 'Clear', temp: 12 },
  { name: 'Rain', gradient: 'linear-gradient(135deg, #0f172a, #1e3a5f, #334155)', accent: '#38bdf8', icon: '🌧️', weather: 'Rain', temp: 15 },
  { name: 'Forest', gradient: 'linear-gradient(135deg, #052e16, #166534, #22c55e)', accent: '#22c55e', icon: '🌲', weather: 'Misty', temp: 19 },
  { name: 'Coffee Shop', gradient: 'linear-gradient(135deg, #291a0e, #451a03, #78350f)', accent: '#d97706', icon: '☕', weather: 'Warm', temp: 24 },
];

const SOUNDS = [
  { key: 'rain', label: 'Rain', icon: '🌧️' },
  { key: 'forest', label: 'Forest', icon: '🌲' },
  { key: 'waves', label: 'Waves', icon: '🌊' },
  { key: 'cafe', label: 'Cafe', icon: '☕' },
  { key: 'whitenoise', label: 'White Noise', icon: '📡' },
  { key: 'lofi', label: 'Lo-fi', icon: '🎵' },
];

const QUOTES = [
  { text: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
  { text: 'Focus on being productive instead of busy.', author: 'Tim Ferriss' },
  { text: 'Small progress is still progress.', author: 'Unknown' },
  { text: 'The way to get started is to quit talking and begin.', author: 'Walt Disney' },
  { text: 'Your focus determines your reality.', author: 'Qui-Gon Jinn' },
  { text: 'It does not matter how slowly you go as long as you do not stop.', author: 'Confucius' },
  { text: 'Everything you\'ve ever wanted is on the other side of fear.', author: 'George Addair' },
  { text: 'You don\'t have to be extreme, just consistent.', author: 'Unknown' },
  { text: 'The best time to plant a tree was 20 years ago. The second best time is now.', author: 'Chinese Proverb' },
  { text: 'Success is the sum of small efforts repeated day in and day out.', author: 'Robert Collier' },
];

const PRESETS = [
  { label: '25/5', focus: 25, break: 5 },
  { label: '50/10', focus: 50, break: 10 },
  { label: '90/20', focus: 90, break: 20 },
  { label: 'Custom', focus: 25, break: 5 },
];

const TICK = 0.1;
const SESSION_KEY = 'focus-session-state';
const STATS_KEY = 'focus-stats';
const BG_KEY = 'focus-custom-bg';
const BLUR_KEY = 'focus-bg-blur';
const VOLUME_KEY = 'focus-volume';

function loadSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
}
function saveSession(state) {
  try { localStorage.setItem(SESSION_KEY, JSON.stringify(state)); } catch {}
}
function clearSession() {
  try { localStorage.removeItem(SESSION_KEY); } catch {}
}

function loadBg() {
  try { return localStorage.getItem(BG_KEY); } catch { return null; }
}
function saveBg(dataUrl) {
  try { localStorage.setItem(BG_KEY, dataUrl); } catch {}
}
function clearBg() {
  try { localStorage.removeItem(BG_KEY); } catch {}
}

function loadBlur() {
  try { return localStorage.getItem(BLUR_KEY) === 'true'; } catch { return false; }
}
function saveBlur(v) {
  try { localStorage.setItem(BLUR_KEY, String(v)); } catch {}
}

function loadVolume() {
  try { const v = parseFloat(localStorage.getItem(VOLUME_KEY)); return isNaN(v) ? 0.5 : v; } catch { return 0.5; }
}
function saveVolume(v) {
  try { localStorage.setItem(VOLUME_KEY, String(v)); } catch {}
}

function loadStats() {
  try {
    const s = localStorage.getItem(STATS_KEY) || localStorage.getItem('pomodoro-stats');
    return s ? JSON.parse(s) : null;
  } catch { return null; }
}
function saveStats(stats) {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
    localStorage.setItem('pomodoro-stats', JSON.stringify(stats));
  } catch {}
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return { text: 'Good morning', icon: '🌅' };
  if (h < 17) return { text: 'Good afternoon', icon: '☀️' };
  if (h < 21) return { text: 'Good evening', icon: '🌆' };
  return { text: 'Late night', icon: '🌙' };
}

function getDayName() {
  return new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

function getTimeStr() {
  return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

const defaultStats = { sessions: 0, focusedMinutes: 0, dailyStreak: 0, lastDate: null, weeklySessions: 0, monthlySessions: 0 };

function CircularRing({ progress, size = 280, strokeWidth = 10 }) {
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - progress * circumference;
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <defs>
        <linearGradient id="ringFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7C5CFF" />
          <stop offset="50%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={strokeWidth} />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none" stroke="url(#ringFill)" strokeWidth={strokeWidth}
        strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset}
        style={{
          transition: 'stroke-dashoffset 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          filter: 'drop-shadow(0 0 40px rgba(124,92,255,0.35)) drop-shadow(0 0 80px rgba(96,165,250,0.2))',
        }}
      />
    </svg>
  );
}

const MemoRing = memo(CircularRing);

function CanvasParticles({ color, count = 60 }) {
  const canvasRef = useRef(null);
  const particlesRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let running = true;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    particlesRef.current = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.2,
      vy: (Math.random() - 0.5) * 0.2 - 0.05,
      size: Math.random() * 2 + 0.5,
      opacity: Math.random() * 0.4 + 0.1,
    }));

    const animate = () => {
      if (!running) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const ps = particlesRef.current;
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.globalAlpha = p.opacity;
        ctx.fill();
      }
      animRef.current = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      running = false;
      if (animRef.current) cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [color, count]);

  return <canvas ref={canvasRef} style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 2 }} />;
}

const MemoCanvas = memo(CanvasParticles);

function SessionCompleteModal({ open, onClose, stats, accent }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          style={{
            position: 'fixed', inset: 0, zIndex: 100,
            background: 'rgba(0,0,0,0.5)',
            backdropFilter: 'blur(12px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.85, opacity: 0, y: 20 }}
            transition={{ type: 'spring', stiffness: 200, damping: 22 }}
            onClick={e => e.stopPropagation()}
            style={{
              width: 340, maxWidth: '90vw',
              background: 'rgba(10,15,35,0.8)', backdropFilter: 'blur(40px)',
              borderRadius: 24, border: '1px solid rgba(255,255,255,0.08)',
              padding: 32, textAlign: 'center',
              boxShadow: `0 30px 80px rgba(0,0,0,0.5), 0 0 60px ${accent}22`,
            }}
          >
            <motion.div
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.1 }}
              style={{ fontSize: 56, marginBottom: 12 }}
            >
              🎉
            </motion.div>
            <h2 style={{ fontSize: 22, fontWeight: 700, color: 'white', marginBottom: 6 }}>
              Session Complete
            </h2>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', marginBottom: 20 }}>
              Great focus! Take a well-deserved break.
            </p>
            <div style={{
              background: 'rgba(255,255,255,0.03)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.05)',
              padding: 14, marginBottom: 20, display: 'flex', justifyContent: 'space-around',
            }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 700, color: accent }}>{stats.sessions}</div>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)' }}>Sessions</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 700, color: accent }}>{stats.focusedMinutes}</div>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)' }}>Minutes</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 700, color: accent }}>{stats.dailyStreak}</div>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)' }}>Streak</div>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={onClose}
              style={{
                width: '100%', padding: '10px', borderRadius: 12, border: 'none',
                background: accent, color: 'white', fontSize: 13, fontWeight: 600,
                cursor: 'pointer', fontFamily: 'var(--font)',
              }}
            >
              Continue
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function FocusPage() {
  const { user } = useAuth();
  const [sceneIdx, setSceneIdx] = useState(() => {
    const h = new Date().getHours();
    if (h < 12) return 0;
    if (h < 17) return 1;
    return 2;
  });
  const [customBg, setCustomBg] = useState(() => loadBg());
  const [bgBlur, setBgBlur] = useState(() => loadBlur());
  const [showBgSettings, setShowBgSettings] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(() => Math.floor(Math.random() * QUOTES.length));
  const [tasks, setTasks] = useState([]);
  const [mode, setMode] = useState('focus');
  const [preset, setPreset] = useState(PRESETS[0]);
  const [focusMins, setFocusMins] = useState(preset.focus);
  const [breakMins, setBreakMins] = useState(preset.break);
  const [timeLeft, setTimeLeft] = useState(preset.focus * 60);
  const [running, setRunning] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activeSound, setActiveSound] = useState(null);
  const [volume, setVolume] = useState(() => loadVolume());
  const [customFocus, setCustomFocus] = useState(25);
  const [customBreak, setCustomBreak] = useState(5);
  const [showCustom, setShowCustom] = useState(false);
  const [resumeSession, setResumeSession] = useState(null);
  const [stats, setStats] = useState(() => loadStats() || defaultStats);
  const [cursorHidden, setCursorHidden] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
  const [sessionComplete, setSessionComplete] = useState(false);
  const [clockStr, setClockStr] = useState(getTimeStr);
  const [dateStr] = useState(getDayName);
  const [exiting, setExiting] = useState(false);
  const [exitBtnVisible, setExitBtnVisible] = useState(true);
  const [holding, setHolding] = useState(false);

  const intervalRef = useRef(null);
  const saveRef = useRef(null);
  const cursorTimerRef = useRef(null);
  const escapeTimerRef = useRef(null);
  const holdTimerRef = useRef(null);
  const exitBtnTimerRef = useRef(null);
  const pageRef = useRef(null);
  const navigate = useNavigate();
  const greeting = useMemo(getGreeting, []);
  const scene = SCENES[sceneIdx % SCENES.length];

  // Lock body scrolling + prevent command palette
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const preventCtrlK = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') e.preventDefault();
    };
    window.addEventListener('keydown', preventCtrlK);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', preventCtrlK);
    };
  }, []);

  // Live clock
  useEffect(() => {
    const t = setInterval(() => setClockStr(getTimeStr()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    API.get('/tasks?limit=5&sort=dueSoon&status=not_started,in_progress')
      .then(r => setTasks(r.data.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setQuoteIdx(prev => (prev + 1) % QUOTES.length), 15000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const saved = loadSession();
    if (saved && saved.timeLeft > 0) setResumeSession(saved);
  }, []);

  useEffect(() => {
    if (running) {
      saveRef.current = setInterval(() => {
        saveSession({ mode, timeLeft, preset: preset.label, focusMins, breakMins, running: true });
      }, 2000);
    } else {
      if (saveRef.current) clearInterval(saveRef.current);
      clearSession();
    }
    return () => { if (saveRef.current) clearInterval(saveRef.current); };
  }, [running, mode, timeLeft, preset, focusMins, breakMins]);

  const handleResume = useCallback(() => {
    if (!resumeSession) return;
    setMode(resumeSession.mode);
    setTimeLeft(resumeSession.timeLeft);
    setPreset(PRESETS.find(p => p.label === resumeSession.preset) || PRESETS[0]);
    if (resumeSession.focusMins) setFocusMins(resumeSession.focusMins);
    if (resumeSession.breakMins) setBreakMins(resumeSession.breakMins);
    setRunning(true);
    setResumeSession(null);
  }, [resumeSession]);

  const handleDiscard = useCallback(() => {
    clearSession();
    setResumeSession(null);
    setRunning(false);
    setTimeLeft(mode === 'focus' ? focusMins * 60 : breakMins * 60);
  }, [mode, focusMins, breakMins]);

  const totalTime = mode === 'focus' ? focusMins * 60 : breakMins * 60;
  const progress = totalTime > 0 ? 1 - timeLeft / totalTime : 0;

  useEffect(() => {
    if (preset.label === 'Custom') {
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
              const today = new Date().toISOString().slice(0, 10);
              setStats(prevStats => {
                const ns = {
                  ...prevStats,
                  sessions: prevStats.sessions + 1,
                  focusedMinutes: prevStats.focusedMinutes + focusMins,
                  lastDate: today,
                  dailyStreak: prevStats.lastDate === today ? prevStats.dailyStreak + 1 : 1,
                  weeklySessions: prevStats.weeklySessions + 1,
                  monthlySessions: prevStats.monthlySessions + 1,
                };
                saveStats(ns);
                return ns;
              });
              setSessionComplete(true);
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

  const toggleTimer = useCallback(() => setRunning(prev => !prev), []);
  const resetTimer = useCallback(() => { setRunning(false); setTimeLeft(mode === 'focus' ? focusMins * 60 : breakMins * 60); }, [mode, focusMins, breakMins]);
  const skipPhase = useCallback(() => { setRunning(false); setMode(prev => prev === 'focus' ? 'break' : 'focus'); }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) { document.documentElement.requestFullscreen().catch(() => {}); setFullscreen(true); }
    else { document.exitFullscreen(); setFullscreen(false); }
  }, []);

  const formatTime = useCallback((seconds) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }, []);

  const handleBgUpload = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const valid = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!valid.includes(file.type)) { toast.error('Please upload a JPG, PNG, or WebP image'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      setCustomBg(dataUrl);
      saveBg(dataUrl);
      toast.success('Background saved');
    };
    reader.readAsDataURL(file);
  }, []);

  const clearCustomBg = useCallback(() => {
    setCustomBg(null);
    clearBg();
    toast.success('Background removed');
  }, []);

  const toggleBlur = useCallback(() => {
    setBgBlur(prev => { const nv = !prev; saveBlur(nv); return nv; });
  }, []);

  const handleVolume = useCallback((e) => {
    const v = parseFloat(e.target.value);
    setVolume(v);
    saveVolume(v);
  }, []);

  const handleExit = useCallback(() => {
    setExiting(true);
    setRunning(false);
    setTimeout(() => navigate('/dashboard'), 300);
  }, [navigate]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === ' ' && e.target === document.body) { e.preventDefault(); toggleTimer(); }
      if (e.key === 'r' || e.key === 'R') resetTimer();
      if (e.key === 'f' || e.key === 'F') toggleFullscreen();
      if (e.key === 'Escape') {
        if (document.fullscreenElement) { document.exitFullscreen(); return; }
        if (escapeTimerRef.current) {
          clearTimeout(escapeTimerRef.current);
          escapeTimerRef.current = null;
          handleExit();
          return;
        }
        escapeTimerRef.current = setTimeout(() => { escapeTimerRef.current = null; }, 2000);
        toast('Press Esc again to exit Focus Mode', { duration: 2000, style: { background: 'rgba(10,15,35,0.8)', backdropFilter: 'blur(20px)', color: 'rgba(255,255,255,0.7)', fontSize: 12, borderRadius: 10, border: '1px solid rgba(255,255,255,0.06)' } });
      }
      if (e.key === 'm' || e.key === 'M') setSoundEnabled(prev => !prev);
      if (e.key === '1') { setRunning(false); setPreset(PRESETS[0]); }
      if (e.key === '2') { setRunning(false); setPreset(PRESETS[1]); }
      if (e.key === '3') { setRunning(false); setPreset(PRESETS[2]); }
    };
    window.addEventListener('keydown', handler);
    return () => {
      window.removeEventListener('keydown', handler);
      if (escapeTimerRef.current) clearTimeout(escapeTimerRef.current);
    };
  }, [toggleTimer, resetTimer, toggleFullscreen, handleExit]);

  // Cursor auto-hide
  useEffect(() => {
    const show = () => {
      setCursorHidden(false);
      clearTimeout(cursorTimerRef.current);
      cursorTimerRef.current = setTimeout(() => setCursorHidden(true), 3000);
    };
    const events = ['mousemove', 'mousedown', 'touchstart'];
    events.forEach(e => window.addEventListener(e, show));
    cursorTimerRef.current = setTimeout(() => setCursorHidden(true), 3000);
    return () => {
      events.forEach(e => window.removeEventListener(e, show));
      clearTimeout(cursorTimerRef.current);
    };
  }, []);

  // Exit button auto-hide (5s)
  useEffect(() => {
    const show = () => setExitBtnVisible(true);
    const hide = () => setExitBtnVisible(false);
    const events = ['mousemove', 'mousedown', 'touchstart'];
    events.forEach(e => window.addEventListener(e, show));
    const onMove = () => {
      clearTimeout(exitBtnTimerRef.current);
      exitBtnTimerRef.current = setTimeout(hide, 5000);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mousedown', onMove);
    window.addEventListener('touchstart', onMove);
    exitBtnTimerRef.current = setTimeout(hide, 5000);
    return () => {
      events.forEach(e => window.removeEventListener(e, show));
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onMove);
      window.removeEventListener('touchstart', onMove);
      clearTimeout(exitBtnTimerRef.current);
    };
  }, []);

  // Mouse position
  useEffect(() => {
    const handler = (e) => setMousePos({ x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight });
    window.addEventListener('mousemove', handler);
    return () => window.removeEventListener('mousemove', handler);
  }, []);

  const bgStyle = useMemo(() => {
    if (customBg) return { backgroundImage: `url(${customBg})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' };
    return { background: scene.gradient };
  }, [customBg, scene]);

  const timerColor = mode === 'focus' ? scene.accent : '#22c55e';

  const completedStats = useMemo(() => ({
    sessions: stats.sessions,
    focusedMinutes: stats.focusedMinutes,
    dailyStreak: stats.dailyStreak,
  }), [stats.sessions, stats.focusedMinutes, stats.dailyStreak]);

  return (
    <motion.div
      ref={pageRef}
      initial={{ opacity: 0, scale: 0.95, filter: 'blur(20px)' }}
      animate={exiting
        ? { opacity: 0, scale: 0.95, filter: 'blur(20px)' }
        : { opacity: 1, scale: 1, filter: 'blur(0px)' }
      }
      transition={{ duration: exiting ? 0.3 : 0.7, ease: [0.16, 1, 0.3, 1] }}
      style={{
        position: 'fixed', inset: 0, overflow: 'hidden',
        fontFamily: 'var(--font, -apple-system, BlinkMacSystemFont, sans-serif)',
        cursor: cursorHidden ? 'none' : 'default',
        height: '100vh',
      }}
    >
      {/* Slow zoom background */}
      <motion.div
        animate={{ scale: [1, 1.04, 1] }}
        transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute', inset: -60,
          ...bgStyle,
          transition: 'background 1.2s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      />

      {/* Dark gradient overlay */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(rgba(4,8,20,0.35), rgba(8,12,35,0.55))',
      }} />

      {/* Optional blur layer */}
      {bgBlur && customBg && (
        <div style={{
          position: 'absolute', inset: 0,
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
        }} />
      )}

      {/* Parallax overlay */}
      <div style={{
        position: 'absolute', inset: -20,
        transform: `translate(${(mousePos.x - 0.5) * 16}px, ${(mousePos.y - 0.5) * 16}px)`,
        transition: 'transform 0.15s ease-out', pointerEvents: 'none',
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(180deg, rgba(4,8,20,0.25) 0%, rgba(8,12,35,0.2) 50%, rgba(4,8,20,0.35) 100%)',
        }} />
      </div>

      {/* Fog */}
      <motion.div
        animate={{
          x: [0, 40, -20, 0],
          y: [0, -25, 15, 0],
          opacity: [0.12, 0.18, 0.08, 0.12],
        }}
        transition={{ duration: 35, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'fixed', inset: 0, zIndex: 1, pointerEvents: 'none',
          background: 'radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.02) 0%, transparent 60%)',
        }}
      />

      {/* Canvas particles */}
      {!customBg && <MemoCanvas color={scene.accent} count={60} />}

      {/* Mouse spotlight */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 3, pointerEvents: 'none',
        background: `radial-gradient(700px circle at ${mousePos.x * 100}% ${mousePos.y * 100}%, rgba(255,255,255,0.05), transparent 50%)`,
        transition: 'background 0.15s ease-out',
      }} />

      {/* Main content */}
      <div style={{
        position: 'relative', zIndex: 5, height: '100vh',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: '80px 24px 100px',
      }}>
        {/* Top bar */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.5 }}
          style={{
            position: 'absolute', top: 20, left: 24, right: 24, zIndex: 10,
            display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', fontWeight: 500, marginBottom: 1 }}>
              {greeting.icon} {greeting.text}
            </div>
            <div style={{ fontSize: 20, fontWeight: 700, color: 'white', letterSpacing: '-0.02em' }}>
              {user?.name?.split(' ')[0] || 'there'}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <motion.button whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }}
              onClick={() => setShowStats(true)}
              style={topBtnStyle} title="Focus stats">
              <FiBarChart2 size={13} />
            </motion.button>
            <motion.button whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }}
              onClick={() => setShowBgSettings(true)}
              style={topBtnStyle} title="Background settings">
              <FiImage size={13} />
            </motion.button>
            <motion.button whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }}
              onClick={toggleFullscreen}
              style={topBtnStyle} title="Toggle fullscreen">
              {fullscreen ? <FiMinimize2 size={13} /> : <FiMaximize2 size={13} />}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={handleExit}
              style={{
                ...topBtnStyle,
                opacity: exitBtnVisible ? 1 : 0.3,
                transition: 'opacity 0.4s ease, background 0.2s',
                marginLeft: 2,
              }}
              title={exitBtnVisible ? 'Exit Focus (Esc ×2)' : ''}
            >
              ✕
            </motion.button>
          </div>
        </motion.div>

        {/* Weather + Date widget */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.4 }}
          style={{
            position: 'absolute', top: 74, left: 24, zIndex: 10,
            display: 'flex', flexDirection: 'column', gap: 1,
          }}
        >
          <div style={{ fontSize: 26, fontWeight: 700, color: 'white', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
            {clockStr}
          </div>
          <div style={{ fontSize: 10.5, color: 'rgba(255,255,255,0.35)', fontWeight: 500 }}>
            {dateStr}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
            <span style={{ fontSize: 14 }}>{scene.icon}</span>
            <span style={{ fontSize: 10.5, color: 'rgba(255,255,255,0.3)' }}>
              {scene.weather} · {scene.temp}°
            </span>
          </div>
        </motion.div>

        {/* Quote */}
        <div style={{ position: 'absolute', top: 80, left: 0, right: 0, textAlign: 'center', zIndex: 5 }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={quoteIdx}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.5 }}
            >
              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', fontStyle: 'italic', lineHeight: 1.6, margin: 0, maxWidth: 420, marginLeft: 'auto', marginRight: 'auto' }}>
                &ldquo;{QUOTES[quoteIdx].text}&rdquo;
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Resume prompt */}
        <AnimatePresence>
          {resumeSession && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              style={{
                position: 'absolute', top: 118, zIndex: 10,
                padding: '8px 16px', borderRadius: 10,
                background: 'rgba(255,255,255,0.06)', backdropFilter: 'blur(16px)',
                border: '1px solid rgba(255,255,255,0.08)',
                display: 'flex', alignItems: 'center', gap: 10,
              }}
            >
              <span style={{ fontSize: 13 }}>⏸️</span>
              <div>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: 'rgba(255,255,255,0.85)' }}>Unfinished session</div>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)' }}>
                  {Math.floor(resumeSession.timeLeft / 60)}m {Math.floor(resumeSession.timeLeft % 60)}s
                </div>
              </div>
              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                onClick={handleResume}
                style={{
                  padding: '4px 12px', borderRadius: 6, border: 'none',
                  background: scene.accent, color: 'white', fontSize: 10.5, fontWeight: 600,
                  cursor: 'pointer', fontFamily: 'var(--font)',
                }}>
                Resume
              </motion.button>
              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                onClick={handleDiscard}
                style={{
                  padding: '4px 8px', borderRadius: 6, border: '1px solid rgba(255,255,255,0.1)',
                  background: 'transparent', color: 'rgba(255,255,255,0.5)', fontSize: 10.5,
                  cursor: 'pointer', fontFamily: 'var(--font)',
                }}>
                Discard
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mode pills */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.4 }}
          style={{ display: 'flex', gap: 5, marginBottom: 22 }}
        >
          {PRESETS.map((p) => (
            <motion.button
              key={p.label}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => { setRunning(false); setPreset(p); if (p.label === 'Custom') setShowCustom(true); }}
              style={{
                padding: '5px 16px', borderRadius: 999, border: '1px solid',
                borderColor: preset.label === p.label ? `${scene.accent}66` : 'rgba(255,255,255,0.06)',
                background: preset.label === p.label ? `${scene.accent}22` : 'rgba(255,255,255,0.03)',
                color: preset.label === p.label ? 'white' : 'rgba(255,255,255,0.4)',
                fontSize: 11.5, fontWeight: preset.label === p.label ? 600 : 400,
                cursor: 'pointer', fontFamily: 'var(--font)',
                backdropFilter: 'blur(12px)',
                transition: 'all 0.2s',
              }}
            >
              {p.label}
            </motion.button>
          ))}
        </motion.div>

        {/* Holding indicator */}
        <AnimatePresence>
          {holding && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              style={{
                position: 'absolute', bottom: 'calc(50% - 190px)', zIndex: 20,
                padding: '5px 14px', borderRadius: 999,
                background: 'rgba(239,68,68,0.15)', backdropFilter: 'blur(16px)',
                border: '1px solid rgba(239,68,68,0.25)',
                color: '#ef4444', fontSize: 10.5, fontWeight: 600,
                letterSpacing: '0.03em', pointerEvents: 'none',
              }}
            >
              Hold to Exit Focus
            </motion.div>
          )}
        </AnimatePresence>

        {/* Timer */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          style={{ textAlign: 'center', position: 'relative' }}
          onTouchStart={() => {
            setHolding(true);
            holdTimerRef.current = setTimeout(() => { setHolding(false); handleExit(); }, 2000);
          }}
          onTouchEnd={() => {
            setHolding(false);
            if (holdTimerRef.current) { clearTimeout(holdTimerRef.current); holdTimerRef.current = null; }
          }}
          onTouchCancel={() => {
            setHolding(false);
            if (holdTimerRef.current) { clearTimeout(holdTimerRef.current); holdTimerRef.current = null; }
          }}
        >
          <div style={{
            position: 'relative', width: 280, height: 280,
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto',
          }}>
            <MemoRing progress={progress} size={280} />
            <div style={{ position: 'absolute', textAlign: 'center' }}>
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  fontSize: 10, fontWeight: 600, color: timerColor,
                  textTransform: 'uppercase', letterSpacing: '0.14em', marginBottom: 8,
                  opacity: 0.5,
                }}
              >
                {mode === 'focus' ? 'Focus' : 'Break'}
              </motion.div>
              <div style={{
                fontSize: 110, fontWeight: 700, lineHeight: 1,
                fontVariantNumeric: 'tabular-nums',
                color: 'white',
                textShadow: '0 2px 40px rgba(0,0,0,0.3)',
                letterSpacing: '-0.04em',
              }}>
                {formatTime(timeLeft)}
              </div>
            </div>
          </div>

          {/* Controls */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, type: 'spring', stiffness: 120, damping: 16 }}
            style={{
              display: 'flex', gap: 16, marginTop: 28,
              justifyContent: 'center', alignItems: 'center',
            }}
          >
            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
              onClick={resetTimer}
              style={controlBtnStyle}
              title="Reset (R)"
            >
              <FiRotateCcw size={14} />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}
              onClick={toggleTimer}
              style={{
                width: 68, height: 68, borderRadius: '50%', border: 'none',
                background: running ? 'rgba(255,255,255,0.08)' : scene.accent,
                backdropFilter: running ? 'blur(20px)' : 'none',
                boxShadow: running ? 'inset 0 0 30px rgba(0,0,0,0.2)' : `0 0 50px ${scene.accent}44`,
                color: 'white', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.2s',
                fontSize: 24,
              }}
              title={running ? 'Pause (Space)' : 'Start (Space)'}
            >
              {running ? <FiPause /> : <FiPlay style={{ marginLeft: 3 }} />}
            </motion.button>

            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
              onClick={skipPhase}
              style={controlBtnStyle}
              title="Skip"
            >
              <FiSkipForward size={14} />
            </motion.button>
          </motion.div>

          {/* Custom timer button */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.3 }}
            style={{ display: 'flex', gap: 6, marginTop: 12, justifyContent: 'center' }}
          >
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
              onClick={() => setShowCustom(true)}
              style={{
                padding: '4px 10px', borderRadius: 999, border: '1px solid rgba(255,255,255,0.06)',
                background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(12px)',
                color: 'rgba(255,255,255,0.35)', fontSize: 10, fontWeight: 500,
                cursor: 'pointer', fontFamily: 'var(--font)',
                display: 'flex', alignItems: 'center', gap: 4,
                transition: 'all 0.2s',
              }}>
              <FiSettings size={9} /> Custom
            </motion.button>
          </motion.div>
        </motion.div>
      </div>

      {/* Bottom panels */}
      <div style={{
        position: 'absolute', bottom: 20, left: 20, right: 20, zIndex: 10,
        display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end',
        gap: 10,
      }}>
        {/* Left: Tasks */}
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6, duration: 0.4 }}
          style={{
            maxWidth: 200, flex: 1,
            background: 'rgba(0,0,0,0.2)', backdropFilter: 'blur(16px)',
            borderRadius: 10, border: '1px solid rgba(255,255,255,0.04)',
            padding: '8px 10px',
          }}
        >
          <div style={{ fontSize: 9, fontWeight: 600, color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 5 }}>
            Today's Tasks
          </div>
          {tasks.length === 0 ? (
            <p style={{ fontSize: 10.5, color: 'rgba(255,255,255,0.2)', margin: 0 }}>No pending tasks</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {tasks.slice(0, 3).map(t => (
                <div key={t._id} style={{ display: 'flex', alignItems: 'center', gap: 5, opacity: 0.55 }}>
                  <FiCircle size={9} style={{ color: 'rgba(255,255,255,0.2)', flexShrink: 0 }} />
                  <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.45)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {t.title}
                  </span>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Center: Scene + Sounds */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.4 }}
          style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}
        >
          {/* Scene switcher */}
          <div style={{
            background: 'rgba(0,0,0,0.2)', backdropFilter: 'blur(16px)',
            borderRadius: 10, border: '1px solid rgba(255,255,255,0.04)',
            padding: '5px 7px',
            display: 'flex', alignItems: 'center', gap: 5,
          }}>
            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
              onClick={() => setSceneIdx(prev => (prev - 1 + SCENES.length) % SCENES.length)}
              style={{
                width: 24, height: 24, borderRadius: 5, border: 'none',
                background: 'rgba(255,255,255,0.04)', color: 'rgba(255,255,255,0.4)',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
              <FiChevronLeft size={11} />
            </motion.button>
            <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', fontWeight: 500, minWidth: 42, textAlign: 'center' }}>
              {scene.name}
            </span>
            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
              onClick={() => setSceneIdx(prev => (prev + 1) % SCENES.length)}
              style={{
                width: 24, height: 24, borderRadius: 5, border: 'none',
                background: 'rgba(255,255,255,0.04)', color: 'rgba(255,255,255,0.4)',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
              <FiChevronRight size={11} />
            </motion.button>
          </div>

          {/* Sounds */}
          <div style={{
            background: 'rgba(0,0,0,0.2)', backdropFilter: 'blur(16px)',
            borderRadius: 10, border: '1px solid rgba(255,255,255,0.04)',
            padding: '5px 8px',
            display: 'flex', alignItems: 'center', gap: 3,
          }}>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setSoundEnabled(prev => !prev)}
              style={{
                width: 24, height: 24, borderRadius: 5, border: 'none',
                background: 'transparent',
                color: soundEnabled ? 'rgba(255,255,255,0.4)' : 'rgba(239,68,68,0.5)',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
              title={soundEnabled ? 'Mute (M)' : 'Unmute (M)'}
            >
              {soundEnabled ? <FiVolume2 size={11} /> : <FiVolumeX size={11} />}
            </motion.button>
            {SOUNDS.map(s => (
              <motion.button
                key={s.key}
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => { if (soundEnabled) setActiveSound(activeSound === s.key ? null : s.key); }}
                style={{
                  width: 26, height: 26, borderRadius: 5, border: 'none',
                  background: activeSound === s.key ? 'rgba(255,255,255,0.1)' : 'transparent',
                  color: activeSound === s.key ? 'white' : 'rgba(255,255,255,0.3)',
                  fontSize: 12, cursor: soundEnabled ? 'pointer' : 'default',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.2s', opacity: soundEnabled ? 1 : 0.4,
                }}
                title={s.label}
              >
                {s.icon}
              </motion.button>
            ))}

            {/* Volume slider */}
            <div style={{
              width: 0, overflow: 'hidden', opacity: activeSound ? 1 : 0,
              transition: 'all 0.3s ease',
              display: 'flex', alignItems: 'center',
              marginLeft: activeSound ? 6 : 0,
            }}>
              {activeSound && (
                <div style={{ width: 56, display: 'flex', alignItems: 'center', gap: 4 }}>
                  {volume < 0.01 ? <FiVolumeX size={9} style={{ color: 'rgba(255,255,255,0.25)' }} />
                    : volume < 0.5 ? <FiVolume1 size={9} style={{ color: 'rgba(255,255,255,0.25)' }} />
                    : <FiVolume2 size={9} style={{ color: 'rgba(255,255,255,0.25)' }} />}
                  <input
                    type="range" min={0} max={1} step={0.01} value={volume}
                    onChange={handleVolume}
                    style={{
                      width: 42, height: 3, appearance: 'none', outline: 'none',
                      background: 'rgba(255,255,255,0.1)', borderRadius: 2,
                      cursor: 'pointer',
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Right: spot for symmetry */}
        <div style={{ maxWidth: 200, flex: 1 }} />
      </div>

      {/* ──────── MODALS ──────── */}

      {/* Background Settings */}
      <AnimatePresence>
        {showBgSettings && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={modalOverlayStyle}
            onClick={() => setShowBgSettings(false)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 10 }}
              transition={{ type: 'spring', stiffness: 200, damping: 25 }}
              onClick={e => e.stopPropagation()}
              style={modalCardStyle}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: 'rgba(255,255,255,0.9)' }}>Background</h3>
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                  onClick={() => setShowBgSettings(false)}
                  style={modalCloseBtnStyle}>
                  <FiX size={11} />
                </motion.button>
              </div>

              <div style={{ marginBottom: 12 }}>
                <div style={modalLabelStyle}>Scenes</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4 }}>
                  {SCENES.map((s, i) => (
                    <motion.button
                      key={s.name} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                      onClick={() => { setSceneIdx(i); setCustomBg(null); clearBg(); }}
                      style={{
                        padding: '7px 4px', borderRadius: 7, border: '1px solid',
                        borderColor: sceneIdx === i && !customBg ? s.accent : 'rgba(255,255,255,0.06)',
                        background: s.gradient, cursor: 'pointer', textAlign: 'center',
                      }}
                    >
                      <div style={{ fontSize: 8.5, fontWeight: 600, color: 'rgba(255,255,255,0.85)' }}>{s.name}</div>
                    </motion.button>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: 12 }}>
                <div style={modalLabelStyle}>Custom Image</div>
                <label style={{
                  display: 'flex', alignItems: 'center', gap: 7,
                  padding: '8px 10px', borderRadius: 7, cursor: 'pointer',
                  border: '1px solid rgba(255,255,255,0.08)',
                  background: 'rgba(255,255,255,0.03)',
                  fontSize: 11, color: 'rgba(255,255,255,0.45)',
                }}>
                  <FiImage size={12} />
                  {customBg ? 'Change image' : 'Upload JPG, PNG, WebP'}
                  <input type="file" accept=".jpg,.jpeg,.png,.webp" hidden onChange={handleBgUpload} />
                </label>
              </div>

              {/* Blur toggle */}
              {customBg && (
                <div style={{ marginBottom: 12 }}>
                  <div style={modalLabelStyle}>Effects</div>
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={toggleBlur}
                    style={{
                      width: '100%', padding: '7px 10px', borderRadius: 7, border: '1px solid',
                      borderColor: bgBlur ? `${scene.accent}55` : 'rgba(255,255,255,0.06)',
                      background: bgBlur ? `${scene.accent}15` : 'rgba(255,255,255,0.03)',
                      color: bgBlur ? 'white' : 'rgba(255,255,255,0.45)',
                      cursor: 'pointer', fontSize: 11, fontWeight: 500,
                      fontFamily: 'var(--font)', textAlign: 'center',
                      transition: 'all 0.2s',
                    }}>
                    {bgBlur ? '✨ Blur ON' : 'Blur OFF'}
                  </motion.button>
                </div>
              )}

              {customBg && (
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.96 }}
                  onClick={clearCustomBg}
                  style={{
                    width: '100%', padding: '8px', borderRadius: 7, border: '1px solid rgba(239,68,68,0.3)',
                    background: 'rgba(239,68,68,0.08)', color: '#ef4444', cursor: 'pointer',
                    fontSize: 10.5, fontWeight: 600, fontFamily: 'var(--font)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
                  }}>
                  <FiTrash2 size={11} /> Remove background
                </motion.button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Custom Timer Modal */}
      <AnimatePresence>
        {showCustom && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={modalOverlayStyle}
            onClick={() => setShowCustom(false)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 10 }}
              transition={{ type: 'spring', stiffness: 200, damping: 25 }}
              onClick={e => e.stopPropagation()}
              style={{ ...modalCardStyle, width: 280 }}
            >
              <h3 style={{ fontSize: 14, fontWeight: 700, color: 'rgba(255,255,255,0.9)', marginBottom: 12 }}>
                Custom Timer
              </h3>
              <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 9.5, color: 'rgba(255,255,255,0.3)', marginBottom: 4 }}>Focus (min)</div>
                  <input type="number" min={1} max={180} value={customFocus}
                    onChange={e => setCustomFocus(Math.max(1, parseInt(e.target.value) || 1))}
                    style={modalInputStyle} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 9.5, color: 'rgba(255,255,255,0.3)', marginBottom: 4 }}>Break (min)</div>
                  <input type="number" min={1} max={60} value={customBreak}
                    onChange={e => setCustomBreak(Math.max(1, parseInt(e.target.value) || 1))}
                    style={modalInputStyle} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  onClick={() => setShowCustom(false)}
                  style={{
                    padding: '6px 14px', borderRadius: 7, border: '1px solid rgba(255,255,255,0.1)',
                    background: 'transparent', color: 'rgba(255,255,255,0.5)', cursor: 'pointer',
                    fontSize: 10.5, fontWeight: 500, fontFamily: 'var(--font)',
                  }}>
                  Cancel
                </motion.button>
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  onClick={() => { setFocusMins(customFocus); setBreakMins(customBreak); setPreset(PRESETS[3]); setShowCustom(false); }}
                  style={{
                    padding: '6px 14px', borderRadius: 7, border: 'none',
                    background: scene.accent, color: 'white', cursor: 'pointer',
                    fontSize: 10.5, fontWeight: 600, fontFamily: 'var(--font)',
                  }}>
                  Start
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats Drawer */}
      <AnimatePresence>
        {showStats && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(0,0,0,0.3)' }}
            onClick={() => setShowStats(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 250, damping: 28 }}
              onClick={e => e.stopPropagation()}
              style={{
                position: 'absolute', right: 0, top: 0, bottom: 0, width: 280, maxWidth: '85vw',
                background: 'rgba(10,15,35,0.8)', backdropFilter: 'blur(30px)',
                borderLeft: '1px solid rgba(255,255,255,0.06)',
                padding: 22, overflowY: 'auto',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: 'rgba(255,255,255,0.9)' }}>Focus Stats</h3>
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                  onClick={() => setShowStats(false)}
                  style={modalCloseBtnStyle}>
                  <FiX size={11} />
                </motion.button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  { label: 'Sessions Today', value: stats.dailyStreak, icon: '🎯' },
                  { label: 'This Week', value: stats.weeklySessions, icon: '📊' },
                  { label: 'This Month', value: stats.monthlySessions, icon: '📅' },
                  { label: 'Total Sessions', value: stats.sessions, icon: '🔄' },
                  { label: 'Minutes Focused', value: stats.focusedMinutes, icon: '⏱️' },
                ].map((s, i) => (
                  <motion.div
                    key={s.label}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                    style={{
                      padding: '9px 10px', borderRadius: 8,
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.04)',
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <span style={{ fontSize: 13 }}>{s.icon}</span>
                      <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)' }}>{s.label}</span>
                    </div>
                    <span style={{ fontSize: 16, fontWeight: 700, color: 'white' }}>{s.value}</span>
                  </motion.div>
                ))}
              </div>

              <div style={{ marginTop: 14, padding: '10px', borderRadius: 8, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.04)' }}>
                <div style={{ fontSize: 10, fontWeight: 600, color: 'rgba(255,255,255,0.5)', marginBottom: 5 }}>Shortcuts</div>
                {[
                  ['Space', 'Play / Pause'],
                  ['R', 'Reset'],
                  ['F', 'Fullscreen'],
                  ['Esc ×2', 'Exit Focus Mode'],
                  ['M', 'Mute'],
                  ['1 / 2 / 3', 'Presets'],
                ].map(([key, desc]) => (
                  <div key={key} style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0', fontSize: 10, color: 'rgba(255,255,255,0.3)' }}>
                    <span style={{
                      padding: '0 4px', borderRadius: 3,
                      background: 'rgba(255,255,255,0.04)', fontSize: 9,
                      fontFamily: 'monospace', color: 'rgba(255,255,255,0.4)',
                    }}>
                      {key}
                    </span>
                    <span>{desc}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Session Complete Modal */}
      <SessionCompleteModal
        open={sessionComplete}
        onClose={() => setSessionComplete(false)}
        stats={completedStats}
        accent={scene.accent}
      />
    </motion.div>
  );
}

const topBtnStyle = {
  width: 32, height: 32, borderRadius: 8, border: '1px solid rgba(255,255,255,0.06)',
  background: 'rgba(255,255,255,0.04)',
  backdropFilter: 'blur(12px)', color: 'rgba(255,255,255,0.5)',
  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
  transition: 'background 0.2s',
};

const controlBtnStyle = {
  width: 40, height: 40, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.06)',
  background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(20px)',
  color: 'rgba(255,255,255,0.5)', cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  transition: 'all 0.2s',
};

const modalOverlayStyle = {
  position: 'fixed', inset: 0, zIndex: 50,
  background: 'rgba(0,0,0,0.4)',
  backdropFilter: 'blur(8px)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
};

const modalCardStyle = {
  width: 320, maxWidth: '90vw',
  background: 'rgba(10,15,35,0.75)', backdropFilter: 'blur(30px)',
  borderRadius: 16, border: '1px solid rgba(255,255,255,0.08)',
  padding: 20, boxShadow: '0 30px 80px rgba(0,0,0,0.4)',
};

const modalCloseBtnStyle = {
  width: 24, height: 24, borderRadius: 5, border: 'none',
  background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.4)',
  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
};

const modalLabelStyle = {
  fontSize: 9.5, fontWeight: 600, color: 'rgba(255,255,255,0.3)',
  textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 5,
};

const modalInputStyle = {
  width: '100%', padding: '8px 10px', borderRadius: 7,
  border: '1px solid rgba(255,255,255,0.08)',
  background: 'rgba(255,255,255,0.03)', color: 'white', fontSize: 12,
  outline: 'none', fontFamily: 'var(--font)',
};
