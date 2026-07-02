import { useEffect, useRef, useState, useCallback } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  FiHome, FiCheckSquare, FiCalendar, FiUser, FiShield, FiSettings, FiLogOut, FiSidebar,
  FiTarget, FiSun, FiMoon,
} from 'react-icons/fi';

const MIN_WIDTH = 180;
const MAX_WIDTH = 360;

const sections = [
  {
    label: 'Main',
    links: [
      { to: '/dashboard', icon: <FiHome size={15} />, label: 'Home' },
      { to: '/focus', icon: <FiTarget size={15} />, label: 'Focus' },
    ],
  },
  {
    label: 'Academics',
    links: [
      { to: '/academics', icon: <FiCalendar size={15} />, label: 'Academics' },
      { to: '/tasks', icon: <FiCheckSquare size={15} />, label: 'Tasks' },
    ],
  },
  {
    label: 'Account',
    links: [
      { to: '/account', icon: <FiUser size={15} />, label: 'Profile Center' },
      { to: '/settings', icon: <FiSettings size={15} />, label: 'Settings' },
    ],
  },
];

const themeKeys = ['dark', 'midnight', 'ocean', 'aurora', 'graphite'];

export default function Sidebar({ onTogglePin, isPinned }) {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const stored = localStorage.getItem('sf-sidebar-width');
    return stored ? parseInt(stored, 10) : 260;
  });
  const draggingRef = useRef(false);
  const sidebarRef = useRef(null);

  const applyWidth = useCallback((w) => {
    const clamped = Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, w));
    document.documentElement.style.setProperty('--sidebar-width', `${clamped}px`);
    setSidebarWidth(clamped);
    localStorage.setItem('sf-sidebar-width', String(clamped));
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty('--sidebar-width', `${sidebarWidth}px`);
  }, [sidebarWidth]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!draggingRef.current) return;
      applyWidth(e.clientX);
    };
    const handleMouseUp = () => { draggingRef.current = false; document.body.style.cursor = ''; document.body.style.userSelect = ''; };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => { window.removeEventListener('mousemove', handleMouseMove); window.removeEventListener('mouseup', handleMouseUp); };
  }, [applyWidth]);

  const cycleTheme = useCallback(() => {
    const idx = themeKeys.indexOf(theme);
    const next = themeKeys[(idx + 1) % themeKeys.length];
    setTheme(next);
  }, [theme, setTheme]);

  const allSections = [...sections];
  if (user?.role === 'admin') {
    allSections.splice(2, 0, {
      label: 'Admin',
      links: [
        { to: '/admin', icon: <FiShield size={15} />, label: 'Admin' },
      ],
    });
  }

  const isDark = theme === 'dark' || theme === 'midnight' || theme === 'graphite';

  return (
    <aside className="sidebar" ref={sidebarRef}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 11 12 14 22 4" />
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
          </svg>
        </div>
        <span className="sidebar-logo-text">StudentFlow</span>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav" role="navigation" aria-label="Main navigation">
        {allSections.map((section, si) => (
          <div key={si} className="sidebar-section">
            {section.label && (
              <div className="sidebar-section-label">{section.label}</div>
            )}
            {section.links.map((link, i) => (
              <motion.div
                key={link.to}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.03 + i * 0.02, type: 'spring', stiffness: 200, damping: 24 }}
              >
                <NavLink
                  to={link.to}
                  end={link.to === '/dashboard'}
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                  aria-label={link.label}
                >
                  <span className="sidebar-link-icon">{link.icon}</span>
                  <span className="sidebar-link-label">{link.label}</span>
                </NavLink>
              </motion.div>
            ))}
          </div>
        ))}
      </nav>

      {/* Footer glass dock */}
      <div className="sidebar-footer">
        <motion.button
          onClick={() => { logout(); navigate('/login'); }}
          aria-label="Logout"
          whileHover={{ x: 3 }}
          className="sidebar-footer-btn"
        >
          <FiLogOut size={14} />
          <span>Sign out</span>
        </motion.button>

        <motion.button
          onClick={cycleTheme}
          aria-label="Toggle theme"
          whileHover={{ x: 3 }}
          className="sidebar-footer-btn"
        >
          {isDark ? <FiSun size={14} /> : <FiMoon size={14} />}
          <span>Theme</span>
        </motion.button>

        <motion.button
          onClick={() => navigate('/account')}
          aria-label="Profile"
          whileHover={{ x: 3 }}
          className="sidebar-footer-btn"
        >
          <FiUser size={14} />
          <span>Profile</span>
        </motion.button>
      </div>

      {/* Pin button */}
      <button
        className="sidebar-pin-btn"
        onClick={() => onTogglePin()}
        title={isPinned ? 'Unpin sidebar' : 'Pin sidebar'}
        aria-label={isPinned ? 'Unpin sidebar' : 'Pin sidebar'}
      >
        <FiSidebar size={10} />
      </button>

      {/* Resize handle */}
      <div
        className="sidebar-resize-handle"
        onMouseDown={(e) => {
          e.preventDefault();
          draggingRef.current = true;
          document.body.style.cursor = 'col-resize';
          document.body.style.userSelect = 'none';
        }}
        title="Drag to resize sidebar"
      />
    </aside>
  );
}
