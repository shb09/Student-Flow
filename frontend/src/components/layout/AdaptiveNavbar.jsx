import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate, useLocation, NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  FiSearch, FiSun, FiMoon, FiUser, FiSettings, FiLogOut, FiHome,
  FiCheckSquare, FiCalendar, FiTarget,
} from 'react-icons/fi';
import { useOverlay } from '../../context/OverlayContext';
import FeedbackModal from '../common/FeedbackModal';
import FloatingPanel from '../common/FloatingPanel';
import NotificationsDropdown from '../common/NotificationsDropdown';

const EXPANDED_HEIGHT = 128;
const COMPACT_HEIGHT = 58;

const navItems = [
  { to: '/dashboard', icon: FiHome, label: 'Home' },
  { to: '/focus', icon: FiTarget, label: 'Focus' },
  { to: '/tasks', icon: FiCheckSquare, label: 'Tasks' },
  { to: '/attendance', icon: FiCalendar, label: 'Attendance' },
  { to: '/profile', icon: FiUser, label: 'Profile' },
  { to: '/settings', icon: FiSettings, label: 'Settings' },
];

const GRADIENT_COLORS = [
  'rgba(56,189,248,0.12)',
  'rgba(52,211,153,0.08)',
  'rgba(99,102,241,0.10)',
  'rgba(56,189,248,0.12)',
];

export default function AdaptiveNavbar({ onCommandPalette }) {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const navRef = useRef(null);
  const scrollRAF = useRef(null);
  const lastScrollY = useRef(0);
  const accumulatedDown = useRef(0);
  const userBtnRef = useRef(null);
  const { isOpen: isOverlayOpen, requestOpen, requestClose } = useOverlay();
  const showUserMenu = isOverlayOpen('usermenu');
  const [searchQuery, setSearchQuery] = useState('');
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  const [navbarVisible, setNavbarVisible] = useState(true);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50 });
  const [clock, setClock] = useState('');
  const [navbarTop, setNavbarTop] = useState(16);
  const [expandedSearchFocused, setExpandedSearchFocused] = useState(false);
  const [gradientShift, setGradientShift] = useState(0);
  const starCanvasRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      if (scrollRAF.current) return;
      scrollRAF.current = requestAnimationFrame(() => {
        const sy = window.scrollY;
        const delta = sy - lastScrollY.current;
        if (delta > 0) {
          accumulatedDown.current += delta;
          if (accumulatedDown.current > 100 && sy > 60) {
            setNavbarVisible(false);
          }
        }
        if (delta < 0) {
          accumulatedDown.current = 0;
          setNavbarVisible(true);
        }
        const scrolled = sy > 40;
        setIsCompact(scrolled);
        setNavbarTop(scrolled ? 12 : 16);
        lastScrollY.current = sy;
        scrollRAF.current = null;
      });
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollRAF.current) cancelAnimationFrame(scrollRAF.current);
    };
  }, []);

  const spacerHeight = (isCompact ? COMPACT_HEIGHT : EXPANDED_HEIGHT) + navbarTop + 8;

  const updateClock = useCallback(() => {
    setClock(new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
  }, []);

  useEffect(() => {
    updateClock();
    const timer = setInterval(updateClock, 10000);
    return () => clearInterval(timer);
  }, [updateClock]);

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      navigate(`/tasks?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const initials = user?.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

  const bgGlass = 'rgba(6,10,18,0.58)';
  const bgGlassCompact = 'rgba(6,10,18,0.75)';
  const borderColor = 'rgba(255,255,255,0.07)';
  const shadowExpanded = '0 8px 40px rgba(0,0,0,0.32)';
  const shadowCompact = '0 20px 80px rgba(0,0,0,0.45)';

  const isActive = (item) =>
    location.pathname === item.to || (item.to !== '/dashboard' && location.pathname.startsWith(item.to));

  return (
    <>
      <motion.nav
        ref={navRef}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setSpotlight({
            x: ((e.clientX - rect.left) / rect.width) * 100,
            y: ((e.clientY - rect.top) / rect.height) * 100,
          });
        }}
        style={{
          position: 'fixed',
          zIndex: 50,
          left: 'var(--navbar-left, 24px)',
          right: 24,
          top: navbarTop,
          width: 'auto',
          borderRadius: isCompact ? 26 : 24,
          background: isCompact ? bgGlassCompact : bgGlass,
          backdropFilter: isCompact ? 'blur(32px) saturate(180%)' : 'blur(22px) saturate(180%)',
          WebkitBackdropFilter: isCompact ? 'blur(32px) saturate(180%)' : 'blur(22px) saturate(180%)',
          boxShadow: isCompact ? shadowCompact : shadowExpanded,
          padding: isCompact ? '0 16px' : '10px 24px',
          overflow: 'hidden',
        }}
        animate={{
          height: isCompact ? COMPACT_HEIGHT : EXPANDED_HEIGHT,
          y: navbarVisible ? 0 : -(isCompact ? COMPACT_HEIGHT + 40 : EXPANDED_HEIGHT + 40),
          borderColor: 'rgba(255,255,255,0.07)',
        }}
        transition={{ type: 'spring', stiffness: 180, damping: 22, mass: 0.8 }}
      >
        {/* Animated gradient border */}
        <motion.div
          style={{
            position: 'absolute', inset: 0, borderRadius: 'inherit', pointerEvents: 'none',
            padding: '1px',
          }}
        >
          <motion.div
            animate={{ backgroundPosition: `${gradientShift}% 0%` }}
            transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
            style={{
              width: '100%', height: '100%', borderRadius: 'inherit',
              background: `linear-gradient(90deg, ${GRADIENT_COLORS.join(', ')})`,
              backgroundSize: '300% 100%',
              mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              maskComposite: 'exclude',
              WebkitMaskComposite: 'xor',
            }}
          />
        </motion.div>
        <motion.div
          animate={{ opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute', inset: -1, borderRadius: 'inherit', pointerEvents: 'none',
            background: `linear-gradient(90deg, transparent, rgba(56,189,248,0.03), transparent)`,
            backgroundSize: '200% 100%',
          }}
        />

        {/* Ambient glow — subtle blue-green sweep */}
        <motion.div
          animate={{
            x: ['-50%', '50%', '-50%'],
            opacity: [0.08, 0.15, 0.08],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute', top: 0, left: 0, width: '200%', height: '100%',
            borderRadius: 'inherit', pointerEvents: 'none',
            background: 'linear-gradient(90deg, transparent, rgba(56,189,248,0.06), rgba(52,211,153,0.04), transparent)',
          }}
        />

        {/* Spotlight overlay */}
        <motion.div
          style={{
            position: 'absolute', inset: 0, borderRadius: 'inherit', pointerEvents: 'none',
            background: `radial-gradient(500px circle at ${spotlight.x}% ${spotlight.y}%, rgba(255,255,255,0.05), transparent 60%)`,
          }}
          animate={{ opacity: isCompact ? 0.5 : 1 }}
          transition={{ duration: 0.3 }}
        />

        {/* Liquid glass sheen */}
        <div
          style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: '50%',
            background: 'linear-gradient(180deg, rgba(255,255,255,0.04) 0%, transparent 100%)',
            pointerEvents: 'none', borderRadius: 'inherit',
          }}
        />

        <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: 8, height: '100%', width: '100%' }}>
          {/* Row 1: Nav items + right items */}
          <motion.div
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%',
            }}
            animate={{ flex: isCompact ? 1 : 'none' }}
            transition={{ type: 'spring', stiffness: 200, damping: 22 }}
          >
            {/* Nav items */}
            <motion.div
              style={{ display: 'flex', alignItems: 'center' }}
              animate={{ gap: isCompact ? 4 : 8 }}
              transition={{ type: 'spring', stiffness: 200, damping: 22 }}
            >
              <AnimatePresence mode="wait">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item);
                  return (
                    <NavLink key={item.to} to={item.to} style={{ textDecoration: 'none' }}>
                      <motion.div
                        layout
                        whileHover={isCompact ? { scale: 1.08 } : { y: -2, scale: 1.03 }}
                        whileTap={{ scale: 0.94 }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: isCompact ? 0 : 8,
                          padding: isCompact ? '7px 12px' : '8px 18px',
                          borderRadius: 12,
                          color: active ? 'var(--primary)' : 'rgba(255,255,255,0.30)',
                          background: active ? 'rgba(var(--primary-rgb), 0.08)' : 'transparent',
                          fontSize: isCompact ? 0 : 13,
                          fontWeight: active ? 600 : 450,
                          cursor: 'pointer',
                          position: 'relative',
                          whiteSpace: 'nowrap',
                          transition: 'color 0.25s, background 0.25s',
                        }}
                        animate={{
                          padding: isCompact ? '7px 12px' : '8px 18px',
                          gap: isCompact ? 0 : 8,
                          fontSize: isCompact ? 0 : 13,
                        }}
                        transition={{ type: 'spring', stiffness: 200, damping: 22 }}
                      >
                        <Icon size={isCompact ? 17 : 15} />
                        <motion.span
                          animate={{ opacity: isCompact ? 0 : 1, width: isCompact ? 0 : 'auto' }}
                          transition={{ type: 'spring', stiffness: 200, damping: 22 }}
                          style={{ overflow: 'hidden' }}
                        >
                          {item.label}
                        </motion.span>

                        {/* Active glow behind pill */}
                        {active && (
                          <motion.div
                            layoutId="adaptiveNavPill"
                            style={{
                              position: 'absolute', inset: 0, borderRadius: 12,
                              border: '1px solid rgba(var(--primary-rgb), 0.15)',
                              boxShadow: '0 0 24px rgba(var(--primary-rgb), 0.08), 0 0 60px rgba(var(--primary-rgb), 0.03)',
                              pointerEvents: 'none',
                            }}
                            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                          />
                        )}
                        {active && (
                          <motion.div
                            layoutId="adaptiveNavGlow"
                            style={{
                              position: 'absolute', bottom: 0, left: '20%', right: '20%',
                              height: 2, borderRadius: 1,
                              background: 'linear-gradient(90deg, transparent, var(--primary), transparent)',
                              opacity: 0.5,
                              pointerEvents: 'none',
                            }}
                            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                          />
                        )}
                      </motion.div>
                    </NavLink>
                  );
                })}
              </AnimatePresence>
            </motion.div>

            {/* Right side */}
            <motion.div
              style={{ display: 'flex', alignItems: 'center' }}
              animate={{ gap: isCompact ? 6 : 12 }}
              transition={{ type: 'spring', stiffness: 200, damping: 22 }}
            >
              {/* Clock */}
              <motion.span
                animate={{ opacity: 1, width: isCompact ? 0 : 'auto', marginRight: isCompact ? 0 : 4 }}
                transition={{ type: 'spring', stiffness: 200, damping: 22 }}
                style={{
                  fontSize: 12, fontWeight: 500, color: 'rgba(255,255,255,0.20)',
                  fontVariantNumeric: 'tabular-nums', letterSpacing: '0.03em',
                  userSelect: 'none', overflow: 'hidden', whiteSpace: 'nowrap',
                }}
              >
                {isCompact ? '' : clock}
              </motion.span>

              {/* Theme toggle */}
              <motion.button
                whileHover={{ scale: 1.12, color: 'rgba(255,255,255,0.5)' }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setTheme(theme === 'dark' ? 'midnight' : 'dark')}
                style={{
                  width: isCompact ? 30 : 32, height: isCompact ? 30 : 32, borderRadius: 8,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: 'transparent', border: 'none',
                  color: 'rgba(255,255,255,0.25)', cursor: 'pointer', flexShrink: 0,
                }}
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <FiSun size={isCompact ? 13 : 15} /> : <FiMoon size={isCompact ? 13 : 15} />}
              </motion.button>

              {/* Notifications */}
              <div style={{ flexShrink: 0 }}>
                <NotificationsDropdown />
              </div>

              {/* User menu */}
              <div style={{ flexShrink: 0 }}>
                <motion.button
                  ref={userBtnRef}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => requestOpen('usermenu')}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)',
                    borderRadius: 8, padding: isCompact ? '2px 6px 2px 2px' : '3px 12px 3px 3px',
                    cursor: 'pointer', color: 'rgba(255,255,255,0.5)',
                    fontSize: 12, fontFamily: 'var(--font)', position: 'relative',
                  }}
                  aria-label="User menu"
                >
                  <div style={{
                    width: isCompact ? 24 : 28, height: isCompact ? 24 : 28, borderRadius: 7,
                    background: 'linear-gradient(135deg, var(--primary), var(--accent, var(--primary)))',
                    color: '#fff',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: isCompact ? 9 : 11, fontWeight: 700,
                    boxShadow: '0 0 12px rgba(var(--primary-rgb), 0.15)',
                    position: 'relative',
                  }}>
                    {initials}
                    {/* Online dot */}
                    <span style={{
                      position: 'absolute', bottom: -1, right: -1,
                      width: 7, height: 7, borderRadius: '50%',
                      background: '#22c55e',
                      border: '1.5px solid rgba(6,10,18,0.9)',
                    }} />
                  </div>
                  <motion.span
                    animate={{ opacity: isCompact ? 0 : 1, width: isCompact ? 0 : 'auto' }}
                    transition={{ type: 'spring', stiffness: 200, damping: 22 }}
                    style={{ overflow: 'hidden', whiteSpace: 'nowrap' }}
                  >
                    {isCompact ? '' : (user?.name?.split(' ')[0] || 'User')}
                  </motion.span>
                </motion.button>

                <FloatingPanel open={showUserMenu} onClose={requestClose} anchorRef={userBtnRef} width={180}>
                  <div style={{ padding: 6 }}>
                    {[
                      { icon: FiUser, label: 'Profile', onClick: () => { requestClose(); navigate('/profile'); } },
                      { icon: FiSettings, label: 'Settings', onClick: () => { requestClose(); navigate('/settings'); } },
                    ].map((item) => (
                      <motion.button
                        key={item.label}
                        whileHover={{ background: 'rgba(255,255,255,0.05)' }}
                        onClick={item.onClick}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 8,
                          padding: '9px 12px', width: '100%', border: 'none',
                          background: 'transparent', color: 'rgba(255,255,255,0.6)',
                          fontSize: 12.5, borderRadius: 10, cursor: 'pointer',
                          fontFamily: 'var(--font)',
                        }}
                      >
                        <item.icon size={13} /> {item.label}
                      </motion.button>
                    ))}
                    <div style={{ height: 1, background: 'rgba(255,255,255,0.04)', margin: '4px 8px' }} />
                    <motion.button
                      whileHover={{ background: 'rgba(224,88,88,0.08)' }}
                      onClick={() => { requestClose(); logout(); navigate('/login'); }}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 8,
                        padding: '9px 12px', width: '100%', border: 'none',
                        background: 'transparent', color: 'rgba(224,88,88,0.6)',
                        fontSize: 12.5, borderRadius: 10, cursor: 'pointer',
                        fontFamily: 'var(--font)',
                      }}
                    >
                      <FiLogOut size={13} /> Sign out
                    </motion.button>
                  </div>
                </FloatingPanel>
              </div>
            </motion.div>
          </motion.div>

          {/* Row 2: Search bar (expanded only) */}
          <motion.div
            style={{ display: 'flex', justifyContent: 'center', width: '100%' }}
            animate={{
              opacity: isCompact ? 0 : 1,
              height: isCompact ? 0 : 'auto',
              marginTop: isCompact ? 0 : 0,
            }}
            transition={{ type: 'spring', stiffness: 200, damping: 22 }}
          >
            <motion.div
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                background: 'rgba(255,255,255,0.03)',
                borderRadius: 10, border: '1px solid rgba(255,255,255,0.05)',
                padding: '6px 14px', position: 'relative', overflow: 'hidden',
              }}
              animate={{
                width: expandedSearchFocused ? 480 : 340,
                borderColor: expandedSearchFocused
                  ? 'rgba(var(--primary-rgb), 0.2)'
                  : 'rgba(255,255,255,0.05)',
                boxShadow: expandedSearchFocused
                  ? '0 0 40px rgba(var(--primary-rgb), 0.05)'
                  : 'none',
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            >
              <FiSearch size={13} style={{ color: 'rgba(255,255,255,0.20)', flexShrink: 0 }} />
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                onFocus={() => setExpandedSearchFocused(true)}
                onBlur={() => setExpandedSearchFocused(false)}
                aria-label="Search tasks"
                style={{
                  background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.65)',
                  fontSize: 13, outline: 'none', width: '100%', fontFamily: 'var(--font)',
                }}
              />
              <motion.span
                style={{
                  fontSize: 9.5, color: 'rgba(255,255,255,0.12)',
                  background: 'rgba(255,255,255,0.03)', padding: '2px 6px',
                  borderRadius: 4, fontWeight: 600, flexShrink: 0, letterSpacing: '0.02em',
                }}
                animate={{ opacity: expandedSearchFocused ? 0.2 : 1 }}
              >
                ⌘K
              </motion.span>

              {expandedSearchFocused && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{
                    position: 'absolute', inset: 0, borderRadius: 10, pointerEvents: 'none',
                    background: 'radial-gradient(300px circle at 50% 50%, rgba(var(--primary-rgb), 0.03), transparent 60%)',
                  }}
                />
              )}
            </motion.div>
          </motion.div>
        </div>
      </motion.nav>

      <div style={{ height: spacerHeight, flexShrink: 0 }} />

      <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
    </>
  );
}
