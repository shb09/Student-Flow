import { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import CountUp from 'react-countup';
import {
  FiCheckSquare, FiClock, FiCalendar, FiAlertTriangle,
  FiPlus, FiArrowRight, FiTrendingUp, FiBarChart2, FiBookOpen, FiStar, FiTarget,
} from 'react-icons/fi';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from 'recharts';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import MotivationHub from '../../components/common/MotivationHub';

const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const educationSlogans = [
  { text: 'Education is the most powerful weapon to change the world.', author: 'Nelson Mandela' },
  { text: 'The beautiful thing about learning is that no one can take it away from you.', author: 'B.B. King' },
  { text: 'Invest in your mind. It pays the best interest.', author: 'Benjamin Franklin' },
  { text: 'The capacity to learn is a gift; the ability to learn is a skill; the willingness to learn is a choice.', author: 'Brian Herbert' },
  { text: 'Education is not preparation for life — education is life itself.', author: 'John Dewey' },
  { text: 'Learning never exhausts the mind.', author: 'Leonardo da Vinci' },
  { text: 'The more that you read, the more things you will know.', author: 'Dr. Seuss' },
  { text: 'Live as if you were to die tomorrow. Learn as if you were to live forever.', author: 'Mahatma Gandhi' },
  { text: 'Knowledge is power. Information is liberating.', author: 'Kofi Annan' },
  { text: 'Study hard what interests you the most in the most undisciplined way.', author: 'Leonardo da Vinci' },
  { text: 'What we learn with pleasure we never forget.', author: 'Alfred Mercier' },
  { text: 'The expert in anything was once a beginner.', author: 'Helen Hayes' },
  { text: 'An investment in knowledge pays the best dividends.', author: 'Benjamin Franklin' },
  { text: 'Curiosity is the wick in the candle of learning.', author: 'William Arthur Ward' },
  { text: 'Develop a passion for learning. If you do, you will never cease to grow.', author: 'Anthony J. D\'Angelo' },
];

const taglines = [
  'Locking in 📚',
  'Ready to lock in 🎯',
  'Grind mode: ON 🔥',
  'One task. One class. One step closer.',
  'Build consistency before chasing perfection.',
  'Today\'s effort becomes tomorrow\'s confidence.',
  'Stay focused. Stay curious.',
  'Every completed task is progress.',
  'Discipline creates opportunities.',
];

function getTagline() {
  const day = new Date().getDate();
  return taglines[day % taglines.length];
}

function getStudyInsights(stats, tasks) {
  const insights = [];
  const completed = stats?.completedTasks || 0;
  const total = stats?.totalTasks || 0;
  const pending = stats?.pendingTasks || 0;

  if (completed > 0) insights.push(`You completed ${completed} task${completed !== 1 ? 's' : ''}.`);
  if (pending === 0 && total > 0) insights.push('All tasks complete. Great work!');
  else if (pending === 1) insights.push('Only one pending task remains.');
  else if (pending > 0) insights.push(`${pending} pending task${pending !== 1 ? 's' : ''} waiting.`);

  if (stats?.overallAttendance >= 75) insights.push('Attendance is healthy across all subjects.');
  else if (stats?.overallAttendance > 0) insights.push('Some subjects need attendance attention.');

  if (stats?.bestSubject && stats?.bestPercentage) {
    insights.push(`Best subject: ${stats.bestSubject} (${stats.bestPercentage}%).`);
  }
  if (stats?.weakestSubject && stats?.weakestPercentage) {
    insights.push(`${stats.weakestSubject} attendance needs attention.`);
  }
  if (stats?.classAverage > 0) {
    const diff = stats.overallAttendance - stats.classAverage;
    if (diff > 0) insights.push(`You are ${diff.toFixed(2)}% above the class average.`);
    else if (diff < 0) insights.push(`You are ${Math.abs(diff).toFixed(2)}% below the class average.`);
    else insights.push('You are at the class average.');
  }
  if (stats?.predictionIfAttend > 0) {
    insights.push(`Attend all subjects next → ${stats.predictionIfAttend}%.`);
  }

  return insights;
}

function SkeletonLoading() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}
      style={{ padding: '24px 32px', maxWidth: 1280, margin: '0 auto' }}>
      <div className="skeleton skeleton-hero" style={{ height: 220, borderRadius: 32, marginBottom: 20 }} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 20 }}>
        {[1, 2, 3, 4].map(i => <div key={i} className="skeleton" style={{ height: 100, borderRadius: 20 }} />)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="skeleton" style={{ height: 180, borderRadius: 24 }} />
          <div className="skeleton" style={{ height: 220, borderRadius: 24 }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="skeleton" style={{ height: 150, borderRadius: 24 }} />
          <div className="skeleton" style={{ height: 160, borderRadius: 24 }} />
        </div>
      </div>
    </motion.div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sloganIndex, setSloganIndex] = useState(0);

  useEffect(() => {
    let mounted = true;
    const fetchData = async () => {
      try {
        const [statsRes, tasksRes] = await Promise.all([
          API.get('/dashboard'),
          API.get('/tasks'),
        ]);
        if (mounted) {
          setStats(statsRes.data.data);
          setTasks(tasksRes.data.data);
        }
      } catch {
        // silent
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchData();
    return () => { mounted = false; };
  }, []);

  const nextSlogan = useCallback(() => {
    setSloganIndex((prev) => (prev + 1) % educationSlogans.length);
  }, []);

  useEffect(() => {
    const timer = setInterval(nextSlogan, 5000);
    return () => clearInterval(timer);
  }, [nextSlogan]);

  const todayStr = useMemo(() => new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  }), []);

  const completed = stats?.completedTasks || 0;
  const total = stats?.totalTasks || 0;
  const pending = stats?.pendingTasks || 0;
  const completionRate = total > 0 ? completed / total : 0;

  const weeklyData = useMemo(() => {
    const counts = {};
    weekDays.forEach((d) => (counts[d] = 0));
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay() + 1);
    tasks.forEach((t) => {
      const created = new Date(t.createdAt);
      if (created >= weekStart && created <= now) {
        const dayName = weekDays[created.getDay() === 0 ? 6 : created.getDay() - 1];
        if (counts[dayName] !== undefined) counts[dayName]++;
      }
    });
    return weekDays.map((d) => ({ name: d, tasks: counts[d] }));
  }, [tasks]);

  const upcomingTasks = useMemo(() => {
    return tasks
      .filter((t) => t.status === 'pending')
      .sort((a, b) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      })
      .slice(0, 5);
  }, [tasks]);

  const todayTasks = useMemo(() => {
    return tasks.filter(t => {
      if (!t.dueDate) return false;
      return new Date(t.dueDate).toDateString() === new Date().toDateString();
    });
  }, [tasks]);

  const insights = useMemo(() => getStudyInsights(stats, tasks), [stats, tasks]);

  if (loading) return <SkeletonLoading />;

  const greeting = new Date().getHours() < 12 ? '🌅 Good morning' : new Date().getHours() < 17 ? '☀️ Good afternoon' : '🌙 Good evening';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      style={{ maxWidth: 1280, margin: '0 auto' }}
    >
      {/* ───── HERO CARD ───── */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="hero-card"
      >
        <div className="hero-bg-glow" />
        <div className="hero-content">
          <div className="hero-left">
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="hero-tagline"
            >
              {getTagline()}
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.4 }}
              className="hero-title"
            >
              {greeting}, {user?.name?.split(' ')[0]}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              className="hero-date"
            >
              {todayStr}
            </motion.p>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.25, duration: 0.4 }}
              className="hero-quote"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={sloganIndex}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.35 }}
                  className="hero-quote-inner"
                >
                  <span className="hero-quote-icon">💡</span>
                  <span className="hero-quote-text">
                    &ldquo;{educationSlogans[sloganIndex].text}&rdquo;
                  </span>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>
          <div className="hero-right">
            <svg width="110" height="110" viewBox="0 0 110 110" style={{ flexShrink: 0 }}>
              <defs>
                <linearGradient id="heroRingGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#7C5CFF" />
                  <stop offset="50%" stopColor="#60A5FA" />
                  <stop offset="100%" stopColor="#22D3EE" />
                </linearGradient>
              </defs>
              <circle cx="55" cy="55" r="48" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="5" />
              <motion.circle
                cx="55" cy="55" r="48" fill="none" stroke="url(#heroRingGrad)" strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={301.59}
                initial={{ strokeDashoffset: 301.59 }}
                animate={{ strokeDashoffset: 301.59 * (1 - completionRate) }}
                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.4 }}
                style={{ transform: 'rotate(-90deg)', transformOrigin: '55px 55px' }}
              />
            </svg>
            <div className="hero-ring-center">
              <motion.span
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6, type: 'spring', stiffness: 200, damping: 15 }}
                className="hero-ring-value"
              >
                {Math.round(completionRate * 100)}%
              </motion.span>
              <span className="hero-ring-label">Complete</span>
            </div>
          </div>
        </div>
        <div className="hero-dots">
          {educationSlogans.map((_, i) => (
            <motion.button
              key={i}
              className={`hero-dot ${i === sloganIndex ? 'active' : ''}`}
              onClick={() => setSloganIndex(i)}
              whileHover={{ scale: 1.3 }}
              whileTap={{ scale: 0.8 }}
              aria-label={`Quote ${i + 1}`}
            />
          ))}
        </div>
      </motion.div>

      {/* ───── INSIGHTS CHIPS ───── */}
      {insights.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 20, marginTop: -8 }}
        >
          {insights.map((insight, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.35 + i * 0.04, type: 'spring', stiffness: 300, damping: 20 }}
              className="insight-chip"
            >
              {insight}
            </motion.span>
          ))}
        </motion.div>
      )}

      {/* ───── STATS ROW ───── */}
      <motion.div
        className="stats-grid"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.4 }}
      >
        {[
          { label: 'Completed', value: completed, icon: <FiCheckSquare size={16} />, color: 'success', desc: 'Tasks done' },
          { label: 'Total Tasks', value: total, icon: <FiBarChart2 size={16} />, color: 'primary', desc: 'All time tasks' },
          { label: 'Pending', value: pending, icon: <FiClock size={16} />, color: 'warning', desc: 'Still to do' },
          { label: 'Attendance', value: stats?.overallAttendance || 0, suffix: '%', icon: <FiTrendingUp size={16} />, color: stats?.subjectsBelow75 > 0 ? 'warning' : 'success', desc: stats?.totalClasses ? `${stats.totalAttendedClasses}/${stats.totalClasses}` : '—' },
        ].map((card, i) => (
          <motion.div
            key={card.label}
            className="stat-card"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.2 + i * 0.06, type: 'spring', stiffness: 180, damping: 18 }}
            whileHover={{ y: -3, boxShadow: '0 12px 48px rgba(0,0,0,0.45)', transition: { duration: 0.15 } }}
            whileTap={{ scale: 0.97 }}
          >
            <div className={`stat-icon ${card.color}`}>{card.icon}</div>
            <div className="stat-info">
              <h3>
                <CountUp end={card.value} duration={1.5} separator="," />
                {card.suffix}
              </h3>
              <p>{card.label}</p>
              <span style={{ fontSize: 10.5, color: 'var(--text-tertiary)', marginTop: 1, display: 'block' }}>{card.desc}</span>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* ───── MAIN GRID: Productivity + Right Column ───── */}
      <div className="dashboard-main-grid">
        {/* ── Left Column ── */}
        <div className="dashboard-col-left">
          {/* Today's Focus */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.4, ease: 'easeOut' }}
            whileHover={{ y: -2, transition: { duration: 0.15 } }}
            className="glass-card"
          >
            <div className="glass-card-header">
              <div className="glass-card-icon" style={{ color: 'var(--primary)' }}>
                <FiTarget size={16} />
              </div>
              <h3 className="glass-card-title">Today&apos;s Focus</h3>
            </div>
            <div className="focus-stats-row">
              <div className="focus-stat">
                <span className="focus-stat-value">
                  <CountUp end={completed} duration={1.5} separator="," />
                </span>
                <span className="focus-stat-label">Tasks Done</span>
              </div>
              <div className="focus-stat-divider" />
              <div className="focus-stat">
                <span className="focus-stat-value">
                  <CountUp end={stats?.overallAttendance || 0} duration={1.5} />%
                </span>
                <span className="focus-stat-label">Attendance</span>
              </div>
              <div className="focus-stat-divider" />
              <div className="focus-stat">
                <span className="focus-stat-value">
                  <CountUp end={pending} duration={1.5} />
                </span>
                <span className="focus-stat-label">Remaining</span>
              </div>
            </div>
            <Link to="/focus" className="glass-btn glass-btn-accent">
              <FiTarget size={13} />
              Start Focus
              <FiArrowRight size={12} />
            </Link>
          </motion.div>

          {/* Today's Tasks */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.4, ease: 'easeOut' }}
            whileHover={{ y: -2, transition: { duration: 0.15 } }}
            className="glass-card"
          >
            <div className="glass-card-header">
              <div className="glass-card-icon" style={{ color: 'var(--success)' }}>
                <FiCheckSquare size={16} />
              </div>
              <h3 className="glass-card-title">Today&apos;s Tasks</h3>
              {todayTasks.length > 0 && (
                <span className="glass-card-badge">{todayTasks.length}</span>
              )}
            </div>
            {todayTasks.length === 0 ? (
              <div className="glass-card-empty">
                <div className="glass-card-empty-icon">🧘</div>
                <p className="glass-card-empty-text">No tasks due today. Clear mind!</p>
              </div>
            ) : (
              <div className="glass-task-list">
                {todayTasks.slice(0, 4).map((t, i) => (
                  <motion.div
                    key={t._id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + i * 0.04 }}
                    className="glass-task-item"
                  >
                    <div className={`glass-task-dot ${t.priority === 'high' ? 'danger' : t.priority === 'medium' ? 'warning' : 'primary'}`} />
                    <div className="glass-task-info">
                      <span className="glass-task-title">{t.title}</span>
                      {t.dueDate && (
                        <span className="glass-task-meta">
                          {new Date(t.dueDate).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      )}
                    </div>
                  </motion.div>
                ))}
                {todayTasks.length > 4 && (
                  <Link to="/tasks" className="glass-task-more">+{todayTasks.length - 4} more</Link>
                )}
              </div>
            )}
            <Link to="/tasks/new" className="glass-btn glass-btn-outline">
              <FiPlus size={13} />
              Add Task
            </Link>
          </motion.div>
        </div>

        {/* ── Right Column ── */}
        <div className="dashboard-col-right">
          {/* Upcoming */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28, duration: 0.4, ease: 'easeOut' }}
            whileHover={{ y: -2, transition: { duration: 0.15 } }}
            className="glass-card"
          >
            <div className="glass-card-header">
              <div className="glass-card-icon" style={{ color: 'var(--info)' }}>
                <FiCalendar size={16} />
              </div>
              <h3 className="glass-card-title">Upcoming</h3>
              {upcomingTasks.length > 0 && (
                <Link to="/tasks" className="glass-card-link">View all</Link>
              )}
            </div>
            {upcomingTasks.length === 0 ? (
              <div className="glass-card-empty">
                <div className="glass-card-empty-icon">🎉</div>
                <p className="glass-card-empty-text">No pending tasks. Clear mind!</p>
              </div>
            ) : (
              <div className="glass-task-list">
                {upcomingTasks.map((t, i) => (
                  <motion.div
                    key={t._id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.08 + i * 0.04 }}
                    className="glass-task-item"
                  >
                    <div className={`glass-task-dot ${t.priority === 'high' ? 'danger' : t.priority === 'medium' ? 'warning' : 'primary'}`} />
                    <div className="glass-task-info">
                      <span className="glass-task-title">{t.title}</span>
                      {t.dueDate && (
                        <span className="glass-task-meta">Due {new Date(t.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.32, duration: 0.4, ease: 'easeOut' }}
            whileHover={{ y: -2, transition: { duration: 0.15 } }}
            className="glass-card"
          >
            <div className="glass-card-header">
              <div className="glass-card-icon" style={{ color: 'var(--warning)' }}>
                <FiStar size={16} />
              </div>
              <h3 className="glass-card-title">Quick Actions</h3>
            </div>
            <div className="quick-actions-grid">
              <Link to="/tasks/new" className="action-btn">
                <div className="action-btn-icon" style={{ background: 'rgba(124,92,255,0.12)', color: '#7C5CFF' }}>
                  <FiPlus size={14} />
                </div>
                <div className="action-btn-text">Add Task</div>
              </Link>
              <Link to="/attendance" className="action-btn">
                <div className="action-btn-icon" style={{ background: 'rgba(45,159,110,0.12)', color: '#2D9F6E' }}>
                  <FiCalendar size={14} />
                </div>
                <div className="action-btn-text">Attendance</div>
              </Link>
              <Link to="/focus" className="action-btn">
                <div className="action-btn-icon" style={{ background: 'rgba(96,165,250,0.12)', color: '#60A5FA' }}>
                  <FiTarget size={14} />
                </div>
                <div className="action-btn-text">Focus</div>
              </Link>
              <Link to="/tasks" className="action-btn">
                <div className="action-btn-icon" style={{ background: 'rgba(224,157,58,0.12)', color: '#E09D3A' }}>
                  <FiBarChart2 size={14} />
                </div>
                <div className="action-btn-text">Analytics</div>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ───── ALERT STRIP ───── */}
      {stats?.subjectsBelow75 > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.35, type: 'spring', stiffness: 200, damping: 20 }}
          className="alert-strip"
        >
          <FiAlertTriangle size={13} />
          <span>{stats.subjectsBelow75} subject{stats.subjectsBelow75 > 1 ? 's' : ''} below 75% attendance.</span>
          <Link to="/attendance" className="alert-strip-action">Review</Link>
        </motion.div>
      )}

      {/* ───── WEEKLY CHART ───── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.4 }}
        whileHover={{ y: -2, transition: { duration: 0.15 } }}
        className="glass-card"
        style={{ marginTop: 16 }}
      >
        <div className="glass-card-header">
          <div className="glass-card-icon" style={{ color: 'var(--primary)' }}>
            <FiBarChart2 size={16} />
          </div>
          <h3 className="glass-card-title">Weekly Progress</h3>
        </div>
        <div style={{ height: 160, marginTop: 4 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData} margin={{ top: 4, right: 0, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 10 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 10 }} allowDecimals={false} />
              <Tooltip
                contentStyle={{ background: 'rgba(10,15,35,0.8)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 10, boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}
                labelStyle={{ fontSize: 11, color: 'rgba(255,255,255,0.7)' }}
              />
              <Bar dataKey="tasks" fill="url(#barGrad)" radius={[4, 4, 0, 0]} maxBarSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* SVG defs for bar chart gradient */}
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.8} />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.15} />
          </linearGradient>
        </defs>
      </svg>
    </motion.div>
  );
}
