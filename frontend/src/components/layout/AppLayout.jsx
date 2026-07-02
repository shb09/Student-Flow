import { useState, useEffect, useCallback, useRef } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import useShortcut from '../../hooks/useShortcut';
import Sidebar from './Sidebar';
import BottomNav from './BottomNav';
import AdaptiveNavbar from './AdaptiveNavbar';
import Footer from './Footer';
import CommandPalette from '../common/CommandPalette';
import FAB from '../common/FAB';
import QuickNotes from '../common/QuickNotes';
import LiveBackground from '../common/LiveBackground';
import OnboardingTour from '../common/OnboardingTour';
import MotivationHub from '../common/MotivationHub';
import CursorEffect from '../common/CursorEffect';
import ReviewPopup from '../common/ReviewPopup';
// Music lives only inside Music Hub page - no floating players

const pageVariants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.28, ease: 'easeOut' } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.15 } },
};

export default function AppLayout() {
  const [sidebarState, setSidebarState] = useState(() => {
    const stored = localStorage.getItem('sf-sidebar-pinned');
    return stored === 'true' ? 'pinned' : 'hidden';
  });
  const [cmdPaletteOpen, setCmdPaletteOpen] = useState(false);
  const [quickNoteOpen, setQuickNoteOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [chromeHidden, setChromeHidden] = useState(false);
  const [floatingClock, setFloatingClock] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const isFocusPage = location.pathname === '/focus';
  const sidebarRef = useRef(null);
  const hoverTimeoutRef = useRef(null);
  const inactivityRef = useRef(null);

  useShortcut([
    { keys: 'ctrl+k', action: () => setCmdPaletteOpen(p => !p) },
    { keys: 'g d', action: () => navigate('/dashboard') },
    { keys: 'g t', action: () => navigate('/tasks') },
    { keys: 'g a', action: () => navigate('/attendance') },
    { keys: 'g p', action: () => navigate('/account') },
    { keys: 'g s', action: () => navigate('/settings') },
    { keys: 'c n', action: () => navigate('/tasks/new') },
    { keys: 'escape', action: () => { setCmdPaletteOpen(false); setQuickNoteOpen(false); } },
  ]);

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  // Update floating clock every second
  useEffect(() => {
    const update = () => {
      setFloatingClock(new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

  // Auto-hide chrome after 5s of inactivity
  const resetInactivity = useCallback(() => {
    if (inactivityRef.current) clearTimeout(inactivityRef.current);
    if (chromeHidden) setChromeHidden(false);
    inactivityRef.current = setTimeout(() => {
      setChromeHidden(true);
    }, 5000);
  }, [chromeHidden]);

  useEffect(() => {
    const events = ['mousemove', 'mousedown', 'click', 'scroll', 'keydown', 'touchstart'];
    events.forEach((e) => window.addEventListener(e, resetInactivity));
    resetInactivity();
    return () => {
      events.forEach((e) => window.removeEventListener(e, resetInactivity));
      if (inactivityRef.current) clearTimeout(inactivityRef.current);
    };
  }, [resetInactivity]);

  // Adaptive sidebar: show on hover near left edge
  const handleMouseMove = useCallback((e) => {
    if (sidebarState === 'pinned') return;
    const zone = 24;
    if (e.clientX <= zone) {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
      setSidebarState('peeking');
    } else if (sidebarState === 'peeking' && e.clientX > 280) {
      hoverTimeoutRef.current = setTimeout(() => setSidebarState('hidden'), 350);
    }
  }, [sidebarState]);

  useEffect(() => {
    if (isMobile) return;
    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    };
  }, [handleMouseMove, isMobile]);

  // Keyboard shortcuts now handled by useShortcut above

  // Sync sidebar visibility to CSS var for navbar positioning
  useEffect(() => {
    const visible = sidebarState === 'pinned' || sidebarState === 'peeking';
    const offset = visible ? 'calc(var(--sidebar-width) + 24px)' : '24px';
    document.documentElement.style.setProperty('--navbar-left', offset);
  }, [sidebarState]);

  // Close sidebar on route change (mobile)
  useEffect(() => {
    if (isMobile) setSidebarState('hidden');
  }, [location.pathname, isMobile]);

  const isPinned = sidebarState === 'pinned';

  if (isFocusPage) {
    return (
      <div className="app-layout" style={{ background: 'transparent' }}>
        <Outlet />
      </div>
    );
  }

  return (
    <div className={`app-layout ${chromeHidden ? 'chrome-hidden' : ''}`}>
      <LiveBackground />
      <OnboardingTour />

      <CommandPalette
        open={cmdPaletteOpen}
        onClose={() => setCmdPaletteOpen(false)}
        onQuickNote={() => { setCmdPaletteOpen(false); setQuickNoteOpen(true); }}
      />

      {/* Desktop sidebar with adaptive reveal */}
      {!isMobile && (
        <>
          <div
            className="sidebar-hover-zone"
            onMouseEnter={() => {
              if (sidebarState !== 'pinned') setSidebarState('peeking');
            }}
            onClick={() => {
              if (sidebarState !== 'pinned') setSidebarState('pinned');
            }}
          />
          {/* Visible tab when sidebar is hidden */}
          {sidebarState === 'hidden' && !chromeHidden && (
            <motion.div
              className="sidebar-tab"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onMouseEnter={() => setSidebarState('peeking')}
              onClick={() => setSidebarState('pinned')}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </motion.div>
          )}
          <div
            ref={sidebarRef}
            className={`sidebar-wrapper ${sidebarState} ${chromeHidden && sidebarState !== 'pinned' ? 'chrome-hidden' : ''}`}
            onMouseEnter={() => {
              if (sidebarState === 'hidden') setSidebarState('peeking');
            }}
            onMouseLeave={() => {
              if (sidebarState === 'peeking') {
                hoverTimeoutRef.current = setTimeout(() => setSidebarState('hidden'), 300);
              }
            }}
          >
            <Sidebar
              isPinned={isPinned}
              onTogglePin={() => {
                const next = isPinned ? 'hidden' : 'pinned';
                setSidebarState(next);
                localStorage.setItem('sf-sidebar-pinned', String(next === 'pinned'));
              }}
            />
          </div>
        </>
      )}

      <div className={`main-content ${sidebarState === 'hidden' ? 'sidebar-hidden' : ''} ${chromeHidden ? 'chrome-hidden' : ''}`}>
        <AdaptiveNavbar
          onCommandPalette={() => setCmdPaletteOpen(true)}
        />

        <main className="page-content">
          <AnimatePresence>
            <motion.div
              key={location.pathname}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>

        <Footer />
      </div>

      {/* Floating clock when chrome is hidden */}
      {chromeHidden && (
        <motion.div
          className="floating-clock"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
        >
          {floatingClock}
        </motion.div>
      )}

      {isMobile && <BottomNav />}

      {!isMobile && (
        <>
          <FAB onQuickNote={() => setQuickNoteOpen(!quickNoteOpen)} />
          <AnimatePresence>
            {quickNoteOpen && <QuickNotes open={quickNoteOpen} onClose={() => setQuickNoteOpen(false)} />}
          </AnimatePresence>
        </>
      )}

      <CursorEffect />
      <ReviewPopup />
    </div>
  );
}
