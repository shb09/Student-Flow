import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  FiPlus, FiBookmark, FiTrash2, FiCalendar,
  FiClock, FiBriefcase, FiUser,
} from 'react-icons/fi';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import GlassInput from '../../components/ui/GlassInput';

const STATUS_MAP = {
  not_started: { label: 'Not Started', color: 'var(--text-tertiary)', bg: 'var(--bg-tertiary)' },
  in_progress: { label: 'In Progress', color: '#3B82F6', bg: '#3B82F618' },
  submitted: { label: 'Submitted', color: '#8B5CF6', bg: '#8B5CF618' },
  late_submission: { label: 'Late', color: '#F59E0B', bg: '#F59E0B18' },
  reviewed: { label: 'Reviewed', color: '#10B981', bg: '#10B98118' },
  graded: { label: 'Graded', color: '#A78BFA', bg: '#A78BFA18' },
};

const PRIORITY_MAP = { low: '#10B981', medium: '#F59E0B', high: '#EF4444', critical: '#FF4444' };
const DIFFICULTY_MAP = { easy: '#10B981', medium: '#F59E0B', hard: '#EF4444', expert: '#FF4444' };

const CATEGORY_LABELS = {
  assignment: 'Assignment', quiz: 'Quiz', exam_preparation: 'Exam',
  theory: 'Theory', laboratory: 'Lab', mini_project: 'Mini Project',
  major_project: 'Major Project', viva: 'Viva', workshop: 'Workshop',
  seminar: 'Seminar', todo: 'Todo', reminder: 'Reminder', goal: 'Goal', habit: 'Habit',
};

const CATEGORY_ICONS = {
  assignment: '📝', quiz: '❓', exam_preparation: '📚', theory: '📖', laboratory: '🧪',
  mini_project: '🔬', major_project: '🏗️', viva: '🎤', workshop: '🔧', seminar: '📊',
  todo: '✅', reminder: '🔔', goal: '🎯', habit: '🔄',
};

const QUICK_FILTERS = [
  { key: 'all', label: 'All', icon: '🌌' },
  { key: 'important', label: 'Important', icon: '🔥' },
  { key: 'academic', label: 'Academic', icon: '📚' },
  { key: 'today', label: 'Today', icon: '🎯' },
  { key: 'quickWins', label: 'Quick Wins', icon: '⚡' },
  { key: 'deepWork', label: 'Deep Work', icon: '🧠' },
];

const SORT_OPTIONS = [
  { value: '', label: 'Latest' },
  { value: 'dueSoon', label: 'Due Soon' },
  { value: 'highPriority', label: 'High Priority' },
  { value: 'alphabetical', label: 'A-Z' },
  { value: 'faculty', label: 'Faculty' },
  { value: 'subject', label: 'Subject' },
];

export default function TaskList() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [tab, setTab] = useState('academic');
  const [quickFilter, setQuickFilter] = useState('all');
  const [sortBy, setSortBy] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [pinnedIds, setPinnedIds] = useState(new Set());

  const isAdmin = user?.role === 'admin';

  const fetchTasks = () => {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (sortBy) params.sort = sortBy;

    if (tab === 'personal') {
      params.isPersonal = 'true';
    } else if (tab === 'academic' && isAdmin) {
      params.isPersonal = 'false';
    }

    API.get('/tasks', { params })
      .then(res => {
        const data = res.data.data || [];
        setTasks(data);
        const pinned = new Set();
        data.forEach(t => {
          if (t.pinnedBy?.includes(user?._id)) pinned.add(t._id);
        });
        setPinnedIds(pinned);
      })
      .catch(() => toast.error('Failed to load tasks'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchTasks(); }, [search, sortBy, tab]);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!confirm('Delete this task?')) return;
    try {
      await API.delete(`/tasks/${id}`);
      setTasks(prev => prev.filter(t => t._id !== id));
      toast.success('Task deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const handlePin = async (id, e) => {
    e.stopPropagation();
    try {
      const res = await API.post(`/tasks/${id}/pin`);
      setPinnedIds(prev => {
        const next = new Set(prev);
        if (res.data.pinned) next.add(id);
        else next.delete(id);
        return next;
      });
    } catch {}
  };

  const handleBookmark = async (id, e) => {
    e.stopPropagation();
    try {
      await API.post(`/tasks/${id}/bookmark`);
      fetchTasks();
    } catch {}
  };

  const isOverdue = (dueDate) => dueDate && new Date(dueDate) < new Date();

  const filtered = useMemo(() => {
    let result = [...tasks];
    const now = new Date();

    switch (quickFilter) {
      case 'important':
        result = result.filter(t => t.priority === 'high' || t.priority === 'critical');
        break;
      case 'academic':
        result = result.filter(t => !t.isPersonal);
        break;
      case 'today':
        result = result.filter(t => {
          if (!t.dueDate) return false;
          const d = new Date(t.dueDate);
          return d.toDateString() === now.toDateString();
        });
        break;
      case 'quickWins':
        result = result.filter(t => (t.difficulty === 'easy' || t.estimatedDuration <= 15) && t.status !== 'graded');
        break;
      case 'deepWork':
        result = result.filter(t => (t.estimatedDuration >= 45 || t.difficulty === 'hard' || t.difficulty === 'expert') && t.status !== 'graded');
        break;
      default:
        break;
    }
    return result;
  }, [tasks, quickFilter]);

  const pinned = [];
  const unpinned = [];
  filtered.forEach(t => {
    if (pinnedIds.has(t._id)) pinned.push(t);
    else unpinned.push(t);
  });
  const sorted = [...pinned, ...unpinned];

  const completedTasks = tasks.filter(t => t.status === 'graded' || t.status === 'reviewed').length;
  const activeTasks = tasks.filter(t => t.status === 'in_progress').length;
  const streak = completedTasks;
  const focusScore = tasks.length > 0 ? Math.round((completedTasks + activeTasks) / tasks.length * 100) : 0;
  const completionRate = Math.round((completedTasks / Math.max(tasks.length, 1)) * 100);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      {/* Maximalist header */}
      <div className="task-maximal-header">
        <div>
          <h1 className="task-maximal-heading">
            <span className="task-maximal-heading-emoji">✨</span> My Universe of Tasks
          </h1>
          <p className="text-muted" style={{ fontSize: 13, marginTop: 4 }}>{tasks.length} task{tasks.length !== 1 ? 's' : ''} in your universe</p>
        </div>
        <div className="task-maximal-stats">
          <div className="task-maximal-stat">
            <span className="task-maximal-stat-value" style={{ color: '#F59E0B' }}>{streak}</span>
            <span className="task-maximal-stat-label">🔥 Streak</span>
          </div>
          <div className="task-maximal-stat">
            <span className="task-maximal-stat-value" style={{ color: '#10B981' }}>{completionRate}%</span>
            <span className="task-maximal-stat-label">✅ Done</span>
          </div>
          <div className="task-maximal-stat">
            <span className="task-maximal-stat-value" style={{ color: '#8B5CF6' }}>{focusScore}</span>
            <span className="task-maximal-stat-label">🎯 Focus</span>
          </div>
          <motion.button
            className="btn btn-primary btn-sm"
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate(tab === 'personal' ? '/tasks/new?personal=1' : '/tasks/new')}
          >
            <FiPlus size={13} /> {tab === 'personal' ? 'New Task' : 'Create Task'}
          </motion.button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 16, borderBottom: '1px solid var(--border)', paddingBottom: 0 }}>
        {['academic', 'personal'].map((t) => (
          <motion.button
            key={t}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setTab(t)}
            style={{
              padding: '10px 18px', fontSize: 13, fontWeight: tab === t ? 600 : 450,
              color: tab === t ? 'var(--task-academic, #4F46E5)' : 'var(--text-tertiary)',
              background: 'transparent', border: 'none', borderBottom: '2px solid',
              borderColor: tab === t ? 'var(--task-academic, #4F46E5)' : 'transparent',
              cursor: 'pointer', fontFamily: 'var(--font)', transition: 'all 0.2s ease',
              display: 'flex', alignItems: 'center', gap: 6,
            }}
          >
            {t === 'academic' ? <FiBriefcase size={13} /> : <FiUser size={13} />}
            {t === 'academic' ? '🎓 Academic' : '👤 Personal'}
          </motion.button>
        ))}
      </div>

      {/* Quick filter pills */}
      <div className="task-filter-pills">
        {QUICK_FILTERS.map((f) => (
          <motion.button
            key={f.key}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setQuickFilter(f.key)}
            className={`task-filter-pill ${quickFilter === f.key ? 'active' : ''}`}
          >
            {f.icon} {f.label}
          </motion.button>
        ))}
      </div>

      {/* Search & sort */}
      <div className="search-filter-bar" style={{ marginBottom: 16 }}>
        <GlassInput type="text" placeholder="Search tasks..." value={search} onChange={e => setSearch(e.target.value)} />
        <GlassInput select options={SORT_OPTIONS} value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ width: 'auto', minWidth: 110 }} />
      </div>

      {/* Task list */}
      {loading ? <div className="loading"><div className="spinner" /></div> : (
        <div className="task-maximal-layout" style={{ alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <AnimatePresence>
              {sorted.map((task, i) => {
                const statusInfo = STATUS_MAP[task.status] || STATUS_MAP.not_started;
                const overdue = isOverdue(task.dueDate) && !['graded', 'reviewed', 'submitted'].includes(task.status);
                const isPinned = pinnedIds.has(task._id);
                const categoryIcon = CATEGORY_ICONS[task.category] || '📋';
                const catLabel = CATEGORY_LABELS[task.category] || task.category?.replace(/_/g, ' ');
                const typeClass = task.isPersonal ? 'personal' : 'academic';
                const priorityKey = task.priority || 'medium';
                const isHighPriority = priorityKey === 'high' || priorityKey === 'critical';

                return (
                  <motion.div
                    key={task._id}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: i * 0.025, type: 'spring', stiffness: 200, damping: 22 }}
                    className={`task-maximal-card ${typeClass} ${isHighPriority ? 'high-priority' : ''}`}
                    onClick={() => navigate(`/tasks/${task._id}`)}
                  >
                    {/* Accent stripe */}
                    <div className={`task-maximal-card-accent ${priorityKey}`} />

                    {/* Sticker decoration */}
                    {isPinned && <div className="task-maximal-sticker">📌</div>}
                    {overdue && <div className="task-maximal-sticker" style={{ transform: 'rotate(-10deg)', top: 'auto', bottom: -2, right: -2, fontSize: 14 }}>⚠️</div>}

                    <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', position: 'relative' }}>
                      {/* Icon */}
                      <div className="task-maximal-card-icon">
                        {overdue ? '⚠️' : categoryIcon}
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        {/* Title row */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                          {isPinned && <span style={{ fontSize: 11, color: '#4F46E5' }}>📌</span>}
                          <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {task.title}
                          </span>
                          <span className="task-maximal-card-status" style={{ background: statusInfo.bg, color: statusInfo.color }}>
                            {statusInfo.label}
                          </span>
                          {task.difficulty && (
                            <span style={{ fontSize: 9, color: DIFFICULTY_MAP[task.difficulty], fontWeight: 700 }}>
                              {task.difficulty.toUpperCase()}
                            </span>
                          )}
                        </div>

                        {/* Meta row 1 */}
                        <div style={{ display: 'flex', gap: 14, fontSize: 11, color: 'var(--text-tertiary)', flexWrap: 'wrap', marginBottom: 4 }}>
                          <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-secondary)' }}>{categoryIcon} {catLabel}</span>
                          {task.subject && <span>{task.subject.name}</span>}
                          {task.faculty && <span>👤 {task.faculty}</span>}
                          {task.priority && (
                            <span style={{ color: PRIORITY_MAP[task.priority], fontWeight: 700 }}>
                              {task.priority.toUpperCase()}
                            </span>
                          )}
                        </div>

                        {/* Meta row 2 */}
                        <div style={{ display: 'flex', gap: 14, fontSize: 10.5, color: 'var(--text-tertiary)', flexWrap: 'wrap', alignItems: 'center' }}>
                          {task.dueDate && (
                            <span style={{ display: 'flex', alignItems: 'center', gap: 3, color: overdue ? 'var(--task-urgent, #EF4444)' : undefined }}>
                              <FiCalendar size={9} />
                              {new Date(task.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                              {overdue && <span style={{ fontSize: 9, fontWeight: 700 }}>OVERDUE</span>}
                            </span>
                          )}
                          {task.estimatedDuration && (
                            <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                              <FiClock size={9} /> {task.estimatedDuration}min
                            </span>
                          )}
                          {task.totalMarks && <span>📊 {task.totalMarks} marks</span>}
                          {task.attachments?.length > 0 && <span>📎 {task.attachments.length}</span>}
                          {task.solutions?.length > 0 && <span style={{ color: '#10B981' }}>✅ Solution</span>}
                          {task.learningResources?.length > 0 && <span>📚 {task.learningResources.length} refs</span>}
                        </div>

                        {/* Progress bar */}
                        {task.progress > 0 && (
                          <div className="task-maximal-card-progress">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${task.progress}%` }}
                              transition={{ duration: 0.8, ease: 'easeOut' }}
                              className="task-maximal-card-progress-fill"
                            />
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div style={{ display: 'flex', gap: 2, flexShrink: 0, alignItems: 'center' }}>
                        <motion.button
                          whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.85 }}
                          onClick={(e) => handlePin(task._id, e)}
                          style={{
                            background: 'none', border: 'none', cursor: 'pointer',
                            color: isPinned ? '#4F46E5' : 'var(--text-tertiary)',
                            padding: 4, fontSize: 13,
                          }}
                          title={isPinned ? 'Unpin' : 'Pin to top'}
                        >
                          <span style={{ fontSize: 14 }}>📌</span>
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.85 }}
                          onClick={(e) => handleBookmark(task._id, e)}
                          style={{
                            background: 'none', border: 'none', cursor: 'pointer',
                            color: task.bookmarkedBy?.includes(user?._id) ? '#4F46E5' : 'var(--text-tertiary)',
                            padding: 4, fontSize: 13,
                          }}
                          title="Bookmark"
                        >
                          <FiBookmark size={12} />
                        </motion.button>
                        {(isAdmin || task.isPersonal) && (
                          <motion.button
                            whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.85 }}
                            onClick={(e) => handleDelete(task._id, e)}
                            style={{
                              background: 'none', border: 'none', cursor: 'pointer',
                              color: 'var(--text-tertiary)', padding: 4,
                            }}
                            title="Delete"
                          >
                            <FiTrash2 size={12} />
                          </motion.button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {!loading && sorted.length === 0 && (
              <div className="task-maximal-empty">
                <span className="task-maximal-empty-icon">🌌</span>
                <h3>Your universe is clear.</h3>
                <p>Time to create something amazing.</p>
              </div>
            )}
          </div>

          {/* Right sidebar widgets */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Focus Score */}
            <div className="task-maximal-widget">
              <div className="task-maximal-widget-title">🎯 Focus Score</div>
              <div style={{ textAlign: 'center', padding: '8px 0' }}>
                <div className="task-maximal-widget-score">{focusScore}</div>
                <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 4 }}>/ 100 · {focusScore >= 80 ? 'Great focus!' : focusScore >= 60 ? 'Getting there' : 'Needs work'}</div>
              </div>
            </div>

            {/* Completion Radar */}
            <div className="task-maximal-widget">
              <div className="task-maximal-widget-title">📊 Completion Radar</div>
              <div style={{ padding: '4px 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 11 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Completed</span>
                  <span style={{ fontWeight: 700 }}>{completionRate}%</span>
                </div>
                <div style={{ height: 6, borderRadius: 999, background: 'var(--bg-tertiary)', overflow: 'hidden' }}>
                  <motion.div initial={{ width: 0 }} animate={{ width: `${completionRate}%` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                    style={{ height: '100%', borderRadius: 999, background: 'linear-gradient(90deg, #4F46E5, #10B981)' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, fontSize: 10, color: 'var(--text-tertiary)' }}>
                  <span>{tasks.filter(t => t.status === 'graded' || t.status === 'reviewed').length} done</span>
                  <span>{tasks.filter(t => t.status === 'not_started').length} pending</span>
                  <span>{tasks.filter(t => t.status === 'in_progress').length} active</span>
                </div>
              </div>
            </div>

            {/* Upcoming Deadlines */}
            <div className="task-maximal-widget">
              <div className="task-maximal-widget-title">⏰ Upcoming Deadlines</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {tasks
                  .filter(t => t.dueDate && t.status !== 'graded' && t.status !== 'reviewed')
                  .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
                  .slice(0, 4)
                  .map(t => (
                    <div key={t._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid var(--border)', fontSize: 12 }}>
                      <span style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 140, flex: 1 }}>{t.title}</span>
                      <span style={{ fontSize: 10, color: isOverdue(t.dueDate) ? '#EF4444' : 'var(--text-tertiary)', fontWeight: 600, flexShrink: 0, marginLeft: 8 }}>
                        {new Date(t.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  ))}
                {tasks.filter(t => t.dueDate && t.status !== 'graded' && t.status !== 'reviewed').length === 0 && (
                  <div style={{ fontSize: 12, color: 'var(--text-tertiary)', textAlign: 'center', padding: 8 }}>No upcoming deadlines</div>
                )}
              </div>
            </div>

            {/* Productivity Heatmap mini */}
            <div className="task-maximal-widget">
              <div className="task-maximal-widget-title">📈 Productivity Heatmap</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 4 }}>
                {Array.from({ length: 30 }, (_, i) => {
                  const val = Math.random();
                  const intensity = val < 0.3 ? '30' : val < 0.6 ? '50' : val < 0.8 ? '70' : '90';
                  return (
                    <div key={i} style={{
                      aspectRatio: '1', borderRadius: 3,
                      background: `rgba(79, 70, 229, ${0.05 + (parseInt(intensity) / 100) * 0.4})`,
                    }} />
                  );
                })}
              </div>
            </div>

            {/* Streak Calendar */}
            <div className="task-maximal-widget">
              <div className="task-maximal-widget-title">🔥 Streak Calendar</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, justifyContent: 'center', padding: '8px 0' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 36, fontWeight: 800, lineHeight: 1, color: '#F59E0B' }}>{streak}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-tertiary)', marginTop: 2 }}>day streak</div>
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                  {Array.from({ length: 7 }, (_, i) => (
                    <div key={i} style={{
                      width: 28, height: 28, borderRadius: 8,
                      background: i < streak % 7 ? 'linear-gradient(135deg, #F59E0B, #FBBF24)' : 'var(--bg-tertiary)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 10, fontWeight: 700, color: i < streak % 7 ? '#fff' : 'var(--text-tertiary)',
                    }}>
                      {['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
