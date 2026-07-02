import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  FiSettings, FiSun, FiMoon, FiEye, FiType,
  FiSidebar, FiRefreshCw, FiCheck, FiCommand,
  FiClock, FiHeadphones, FiZap,
} from 'react-icons/fi';
import { useTheme } from '../../context/ThemeContext';
import GlassInput from '../../components/ui/GlassInput';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

const themeCards = [
  { key: 'dark', label: 'Dark', colors: ['#FF8A5B', '#050506'], accent: '#FF8A5B', desc: 'Ultra dark & warm' },
  { key: 'midnight', label: 'Midnight', colors: ['#6EA8FE', '#030712'], accent: '#6EA8FE', desc: 'Deep blue' },
  { key: 'ocean', label: 'Ocean', colors: ['#18BFFF', '#02131B'], accent: '#18BFFF', desc: 'Deep sea' },
  { key: 'aurora', label: 'Aurora', colors: ['#22C55E', '#02080A'], accent: '#22C55E', desc: 'Northern lights' },
  { key: 'graphite', label: 'Graphite', colors: ['#BDBDBD', '#090909'], accent: '#BDBDBD', desc: 'Monochrome' },
];

const shortcuts = [
  { keys: 'Ctrl+K', action: 'Open Command Palette', color: '#E85D3A' },
  { keys: 'G → D', action: 'Dashboard', color: '#2EC4B6' },
  { keys: 'G → T', action: 'Tasks', color: '#7C6AFA' },
  { keys: 'G → A', action: 'Attendance', color: '#F4A261' },
  { keys: 'G → P', action: 'Profile', color: '#E85D3A' },
  { keys: 'G → S', action: 'Settings', color: '#2EC4B6' },
  { keys: 'C → N', action: 'New Task', color: '#7C6AFA' },
  { keys: 'Esc', action: 'Close / Cancel', color: '#F4A261' },
];

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [motionEnabled, setMotionEnabled] = useState(() => {
    return localStorage.getItem('sf-motion') !== 'disabled';
  });
  const [sidebarPinned, setSidebarPinned] = useState(() => {
    return localStorage.getItem('sidebarPinned') === 'true';
  });
  const [fontSize, setFontSize] = useState(() => {
    return parseInt(localStorage.getItem('sf-font-size') || '16');
  });

  const handleReset = useCallback(() => {
    if (!window.confirm('Reset all settings to default?')) return;
    localStorage.clear();
    localStorage.setItem('sf-theme', 'dark');
    window.location.reload();
  }, []);

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible">
      <motion.div className="page-header" variants={itemVariants}>
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FiSettings size={24} /> Settings
          </h1>
          <p className="text-muted">Customize your experience</p>
        </div>
      </motion.div>

      {/* Theme Selection */}
      <motion.div className="card" variants={itemVariants} style={{ marginBottom: 16 }}>
        <div className="flex-between" style={{ marginBottom: 16 }}>
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 600 }}>Theme</h3>
            <p className="text-muted text-sm">Choose your vibe — updates everywhere instantly</p>
          </div>
          <motion.div
            animate={{ rotate: theme === 'dark' ? 180 : 0 }}
            transition={{ duration: 0.3 }}
            style={{ color: 'var(--primary)', fontWeight: 600, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}
          >
            {theme === 'dark' ? <FiMoon size={16} /> : <FiSun size={16} />}
          </motion.div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 8 }}>
          {themeCards.map((s) => (
            <motion.button
              key={s.key}
              onClick={() => setTheme(s.key)}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.96 }}
              aria-label={`Switch to ${s.label}`}
              title={s.label}
              style={{
                padding: '12px 10px', borderRadius: 'var(--radius-md)',
                background: `linear-gradient(135deg, ${s.colors[0]}, ${s.colors[1]})`,
                border: theme === s.key ? '2.5px solid var(--primary)' : '2px solid var(--border)',
                cursor: 'pointer', textAlign: 'center', position: 'relative', overflow: 'hidden',
              }}
            >
              {theme === s.key && (
                <motion.span
                  initial={{ scale: 0, rotate: -90 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                  style={{
                    position: 'absolute', top: 4, right: 4,
                    width: 18, height: 18, borderRadius: '50%',
                    background: s.accent, display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  <FiCheck size={10} color="white" />
                </motion.span>
              )}
              <div style={{ fontSize: 11, fontWeight: 600, color: 'white', textShadow: '0 1px 3px rgba(0,0,0,0.3)' }}>{s.label}</div>
              <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.5)', marginTop: 2 }}>{s.desc}</div>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Appearance Settings */}
      <motion.div className="card" variants={itemVariants} style={{ marginBottom: 16 }}>
        <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <FiEye size={16} /> Appearance
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="flex-between">
            <div>
              <span style={{ fontSize: 14, fontWeight: 500 }}>Reduce Motion</span>
              <p className="text-muted text-xs">Disable animations & transitions</p>
            </div>
            <GlassInput type="checkbox" label="" checked={!motionEnabled} onChange={() => { setMotionEnabled(!motionEnabled); localStorage.setItem('sf-motion', motionEnabled ? 'disabled' : 'enabled'); }} />
          </div>

          <div className="flex-between">
            <div>
              <span style={{ fontSize: 14, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
                <FiSidebar size={14} /> Pin Sidebar
              </span>
              <p className="text-muted text-xs">Keep sidebar always visible</p>
            </div>
            <GlassInput type="checkbox" label="" checked={sidebarPinned} onChange={() => { setSidebarPinned(!sidebarPinned); localStorage.setItem('sidebarPinned', String(!sidebarPinned)); }} />
          </div>

          <div className="flex-between">
            <div>
              <span style={{ fontSize: 14, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
                <FiType size={14} /> Font Size
              </span>
              <p className="text-muted text-xs">Adjust base font size</p>
            </div>
            <div className="flex-center gap-2">
              <motion.button className="btn btn-ghost btn-sm" whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => { const n = Math.max(14, fontSize - 1); setFontSize(n); localStorage.setItem('sf-font-size', String(n)); }} disabled={fontSize <= 14} aria-label="Decrease font size">A−</motion.button>
              <span style={{ fontSize: 13, fontWeight: 600, minWidth: 28, textAlign: 'center' }}>{fontSize}</span>
              <motion.button className="btn btn-ghost btn-sm" whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => { const n = Math.min(20, fontSize + 1); setFontSize(n); localStorage.setItem('sf-font-size', String(n)); }} disabled={fontSize >= 20} aria-label="Increase font size">A+</motion.button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Keyboard Shortcuts */}
      <motion.div className="card" variants={itemVariants} style={{ marginBottom: 16 }}>
        <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <FiCommand size={16} /> Keyboard Shortcuts
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 8 }}>
          {shortcuts.map((s, i) => (
            <motion.div
              key={s.keys}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 + i * 0.04, type: 'spring', stiffness: 200, damping: 20 }}
              whileHover={{ y: -2, boxShadow: 'var(--shadow-sm)' }}
              style={{
                padding: '10px 12px', borderRadius: 'var(--radius-md)',
                background: 'var(--bg-tertiary)', border: '1px solid var(--border)',
                display: 'flex', alignItems: 'center', gap: 10,
              }}
            >
              <div
                style={{
                  width: 28, height: 28, borderRadius: 'var(--radius-sm)',
                  background: `${s.color}18`, color: s.color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 10, fontWeight: 700, flexShrink: 0,
                  border: `1px solid ${s.color}30`,
                }}
              >
                {s.keys.includes('→') ? s.keys[0] : s.keys.includes('+') ? s.keys.split('+')[1]?.trim()[0] || s.keys[0] : s.keys[0]}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 1 }}>{s.keys}</div>
                <div style={{ fontSize: 11.5, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.action}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Motion Preview */}
      {motionEnabled && (
        <motion.div className="card" variants={itemVariants} style={{ marginBottom: 16 }}>
          <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            <FiEye size={16} /> Motion Preview
          </h3>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <motion.div
              style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: 'var(--primary)', cursor: 'pointer' }}
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ scale: 1.2, rotate: 10 }}
            />
            <motion.div
              style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: 'var(--highlight)', cursor: 'pointer' }}
              animate={{ rotate: [0, 15, -15, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ scale: 1.2 }}
            />
            <motion.div
              style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--support)', cursor: 'pointer' }}
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ scale: 1.3 }}
            />
            <motion.div
              style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: 'var(--secondary)', cursor: 'pointer' }}
              animate={{ borderRadius: ['var(--radius-md)', '50%', 'var(--radius-md)'] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ scale: 1.2 }}
            />
          </div>
          <p className="text-muted text-xs" style={{ marginTop: 10 }}>These animated blocks preview the app's motion feel.</p>
        </motion.div>
      )}

      {/* Reset */}
      <motion.div className="card" variants={itemVariants}>
        <div className="flex-between">
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 600 }}>Reset Preferences</h3>
            <p className="text-muted text-xs">Reset all settings to default</p>
          </div>
          <motion.button className="btn btn-outline" onClick={handleReset} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <FiRefreshCw size={14} /> Reset
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
