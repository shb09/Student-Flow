import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiGrid, FiCheckSquare, FiCalendar, FiUser, FiShield,
  FiSettings, FiPlus, FiSearch, FiEdit3, FiZap, FiClock,
  FiBookOpen, FiMessageSquare, FiCpu, FiHome, FiTarget,
} from 'react-icons/fi';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const RECENT_KEY = 'sf-cmd-recent';

const NAV_ITEMS = [
  { id: 'nav-dashboard', label: 'Go to Home', icon: <FiHome size={14} />, path: '/dashboard', shortcut: 'G D', category: 'navigation' },
  { id: 'nav-focus', label: 'Go to Focus', icon: <FiTarget size={14} />, path: '/focus', shortcut: 'G F', category: 'navigation' },
  { id: 'nav-academics', label: 'Go to Academics', icon: <FiBookOpen size={14} />, path: '/academics', shortcut: 'G A', category: 'navigation' },
  { id: 'nav-tasks', label: 'Go to Tasks', icon: <FiCheckSquare size={14} />, path: '/tasks', shortcut: 'G T', category: 'navigation' },
  { id: 'nav-account', label: 'Go to Account', icon: <FiUser size={14} />, path: '/account', shortcut: 'G P', category: 'navigation' },
  { id: 'nav-settings', label: 'Go to Settings', icon: <FiSettings size={14} />, path: '/settings', shortcut: 'G S', category: 'navigation' },
  { id: 'nav-admin', label: 'Go to Admin', icon: <FiShield size={14} />, path: '/admin', shortcut: null, category: 'navigation', adminOnly: true },
];

const QUICK_ACTIONS = [
  { id: 'qa-new-task', label: 'New Task', icon: <FiPlus size={14} />, path: '/tasks/new', shortcut: 'C N', category: 'quick' },
  { id: 'qa-focus', label: 'Start Focus Session', icon: <FiZap size={14} />, path: '/focus', shortcut: 'C F', category: 'quick' },
  { id: 'qa-subject', label: 'Add Subject', icon: <FiBookOpen size={14} />, path: '/admin', shortcut: null, category: 'quick', adminOnly: true },
  { id: 'qa-conduct', label: 'Conduct Class', icon: <FiCalendar size={14} />, path: '/academics', shortcut: null, category: 'quick', adminOnly: true },
  { id: 'qa-simulator', label: 'Open Attendance Simulator', icon: <FiCpu size={14} />, path: '/academics?tab=simulator', shortcut: null, category: 'quick' },
  { id: 'qa-ticket', label: 'Create Support Ticket', icon: <FiMessageSquare size={14} />, path: '/account?tab=feedback', shortcut: null, category: 'quick' },
  { id: 'qa-quicknote', label: 'Quick Note', icon: <FiEdit3 size={14} />, action: 'quicknote', shortcut: null, category: 'quick' },
];

const SECTION_LABELS = {
  navigation: { label: 'Navigation', icon: '🔍' },
  tasks: { label: 'Tasks', icon: '📋' },
  subjects: { label: 'Subjects', icon: '📚' },
  quick: { label: 'Quick Actions', icon: '⚡' },
  recent: { label: 'Recent', icon: '🕐' },
};

function loadRecent() {
  try { return JSON.parse(localStorage.getItem(RECENT_KEY)) || []; } catch { return []; }
}

function saveRecent(items) {
  try { localStorage.setItem(RECENT_KEY, JSON.stringify(items.slice(0, 10))); } catch {}
}

function fuzzyMatch(text, query) {
  const lower = text.toLowerCase();
  const q = query.toLowerCase();
  let qi = 0;
  for (let i = 0; i < lower.length && qi < q.length; i++) {
    if (lower[i] === q[qi]) qi++;
  }
  return qi === q.length;
}

export default function CommandPalette({ open, onClose, onQuickNote }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [tasks, setTasks] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [recentActions, setRecentActions] = useState([]);
  const inputRef = useRef(null);
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
      setRecentActions(loadRecent());
      API.get('/tasks?limit=10&sort=dueSoon').then(r => setTasks(r.data.data || [])).catch(() => {});
      API.get('/subjects').then(r => setSubjects(r.data.data || [])).catch(() => {});
    }
  }, [open]);

  const addRecent = useCallback((item) => {
    setRecentActions(prev => {
      const filtered = prev.filter(r => r.id !== item.id);
      const updated = [{ id: item.id, label: item.label, path: item.path, category: item.category || 'navigation' }, ...filtered].slice(0, 10);
      saveRecent(updated);
      return updated;
    });
  }, []);

  const sections = [];

  // Navigation
  const navItems = NAV_ITEMS.filter(item => !item.adminOnly || isAdmin);
  const filteredNav = navItems.filter(item => !query || fuzzyMatch(item.label, query) || fuzzyMatch(item.path, query));
  if (filteredNav.length > 0) sections.push({ key: 'navigation', label: SECTION_LABELS.navigation, items: filteredNav });

  // Tasks
  if (!query || query.length >= 1) {
    const filteredTasks = tasks.filter(t => !query || fuzzyMatch(t.title, query) || (t.subject?.name && fuzzyMatch(t.subject.name, query)));
    if (filteredTasks.length > 0) {
      sections.push({
        key: 'tasks',
        label: SECTION_LABELS.tasks,
        items: filteredTasks.slice(0, 5).map(t => ({
          id: `task-${t._id}`,
          label: t.title,
          subtitle: t.subject?.name || t.category?.replace(/_/g, ' ') || '',
          icon: '📋',
          path: `/tasks/${t._id}`,
          category: 'tasks',
        })),
      });
    }
  }

  // Subjects
  if (!query || query.length >= 1) {
    const filteredSubjects = subjects.filter(s => !query || fuzzyMatch(s.name, query) || fuzzyMatch(s.subjectType || '', query));
    if (filteredSubjects.length > 0) {
      sections.push({
        key: 'subjects',
        label: SECTION_LABELS.subjects,
        items: filteredSubjects.slice(0, 5).map(s => ({
          id: `subject-${s._id}`,
          label: s.name,
          subtitle: s.subjectType === 'laboratory' ? '🧪 Lab' : '📖 Theory',
          icon: '📚',
          path: '/academics',
          category: 'subjects',
        })),
      });
    }
  }

  // Quick Actions
  const qaItems = QUICK_ACTIONS.filter(item => !item.adminOnly || isAdmin);
  const filteredQA = qaItems.filter(item => !query || fuzzyMatch(item.label, query));
  if (filteredQA.length > 0) sections.push({ key: 'quick', label: SECTION_LABELS.quick, items: filteredQA });

  // Recent (only show when no query)
  if (!query && recentActions.length > 0) {
    const recentItems = recentActions.map(r => ({
      id: r.id,
      label: r.label,
      icon: '🕐',
      path: r.path,
      action: r.id === 'qa-quicknote' ? 'quicknote' : undefined,
      category: 'recent',
    }));
    sections.push({ key: 'recent', label: SECTION_LABELS.recent, items: recentItems });
  }

  const allItems = sections.flatMap((s, si) => s.items.map((item, ii) => ({ ...item, sectionIndex: si, itemIndex: ii })));

  const execute = useCallback((item) => {
    addRecent(item);
    onClose();
    if (item.action === 'quicknote') {
      onQuickNote?.();
    } else if (item.path) {
      if (item.path.includes('?')) {
        const [base, qs] = item.path.split('?');
        const params = new URLSearchParams(qs);
        navigate(`${base}?${params.toString()}`);
      } else {
        navigate(item.path);
      }
    }
  }, [navigate, onClose, onQuickNote, addRecent]);

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIndex(i => Math.min(i + 1, allItems.length - 1)); }
      if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIndex(i => Math.max(i - 1, 0)); }
      if (e.key === 'Enter' && allItems[selectedIndex]) execute(allItems[selectedIndex]);
      if (e.key === 'Escape') onClose();
    };
    if (open) {
      window.addEventListener('keydown', handler);
      return () => window.removeEventListener('keydown', handler);
    }
  }, [open, allItems, selectedIndex, execute, onClose]);

  useEffect(() => { setSelectedIndex(0); }, [query]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="cmd-palette-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="cmd-palette"
            initial={{ opacity: 0, y: -20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={e => e.stopPropagation()}
          >
            <div className="cmd-palette-input">
              <FiSearch size={16} style={{ color: 'var(--text-tertiary)', flexShrink: 0 }} />
              <input
                ref={inputRef}
                type="text"
                placeholder="Search pages, tasks, subjects, or actions..."
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
              <span className="kbd" style={{ fontSize: 9 }}>ESC</span>
            </div>
            <div className="cmd-palette-results" style={{ maxHeight: 400 }}>
              {sections.length === 0 ? (
                <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: 13 }}>
                  No results for "{query}"
                </div>
              ) : (
                sections.map((section, si) => (
                  <div key={section.key}>
                    <div style={{
                      padding: '6px 14px 4px', fontSize: 10, fontWeight: 600,
                      color: 'var(--text-tertiary)', textTransform: 'uppercase',
                      letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: 4,
                    }}>
                      <span>{section.label.icon}</span> {section.label.label}
                    </div>
                    {section.items.map((item, ii) => {
                      const globalIdx = allItems.findIndex(a => a.id === item.id);
                      return (
                        <motion.div
                          key={item.id}
                          className={`cmd-palette-item ${globalIdx === selectedIndex ? 'active' : ''}`}
                          onClick={() => execute(item)}
                          onMouseEnter={() => setSelectedIndex(globalIdx)}
                          initial={{ opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: ii * 0.008 }}
                          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 12px' }}
                        >
                          <span className="cmd-palette-item-icon" style={{ fontSize: 14, width: 20, textAlign: 'center' }}>
                            {typeof item.icon === 'string' ? <span>{item.icon}</span> : item.icon}
                          </span>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 13, fontWeight: 500, color: globalIdx === selectedIndex ? 'var(--primary)' : 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {item.label}
                            </div>
                            {item.subtitle && (
                              <div style={{ fontSize: 10.5, color: 'var(--text-tertiary)', marginTop: 1 }}>{item.subtitle}</div>
                            )}
                          </div>
                          {item.shortcut && (
                            <span className="cmd-palette-shortcut">{item.shortcut}</span>
                          )}
                        </motion.div>
                      );
                    })}
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
