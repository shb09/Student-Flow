import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiCalendar, FiClock, FiCheckCircle, FiAlertTriangle, FiTrendingUp, FiList } from 'react-icons/fi';
import API from '../../services/api';

export default function ProductivityDashboard() {
  const [stats, setStats] = useState({
    total: 0, completed: 0, pending: 0, overdue: 0, dueToday: 0,
    completionPercent: 0, weeklyScore: 0, monthlyScore: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await API.get('/tasks');
        const tasks = res.data.data || [];
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const weekAgo = new Date(today);
        weekAgo.setDate(weekAgo.getDate() - 7);
        const monthAgo = new Date(today);
        monthAgo.setDate(monthAgo.getDate() - 30);

        const completed = tasks.filter(t => t.status === 'graded' || t.status === 'reviewed').length;
        const pending = tasks.filter(t => t.status === 'not_started' || t.status === 'in_progress').length;
        const overdue = tasks.filter(t => t.dueDate && new Date(t.dueDate) < now && t.status !== 'graded' && t.status !== 'reviewed').length;
        const dueToday = tasks.filter(t => {
          if (!t.dueDate) return false;
          const due = new Date(t.dueDate);
          return due.toDateString() === today.toDateString();
        }).length;

        const weekTasks = tasks.filter(t => new Date(t.createdAt) >= weekAgo);
        const monthTasks = tasks.filter(t => new Date(t.createdAt) >= monthAgo);
        const weekDone = weekTasks.filter(t => t.status === 'graded' || t.status === 'reviewed').length;
        const monthDone = monthTasks.filter(t => t.status === 'graded' || t.status === 'reviewed').length;

        setStats({
          total: tasks.length, completed, pending, overdue, dueToday,
          completionPercent: tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0,
          weeklyScore: weekTasks.length > 0 ? Math.round((weekDone / weekTasks.length) * 100) : 0,
          monthlyScore: monthTasks.length > 0 ? Math.round((monthDone / monthTasks.length) * 100) : 0,
        });
      } catch {} finally { setLoading(false); }
    };
    fetchData();
    const t = setInterval(fetchData, 30000);
    return () => clearInterval(t);
  }, []);

  if (loading) return <div className="spinner" style={{ width: 20, height: 20, margin: '0 auto' }} />;

  const cards = [
    { icon: <FiCalendar size={16} />, label: 'Due Today', value: stats.dueToday, color: 'var(--primary)', bg: 'var(--primary-bg)' },
    { icon: <FiAlertTriangle size={16} />, label: 'Overdue', value: stats.overdue, color: 'var(--danger)', bg: 'var(--danger-bg)' },
    { icon: <FiCheckCircle size={16} />, label: 'Completed', value: stats.completed, color: 'var(--success)', bg: 'var(--success-bg)' },
    { icon: <FiList size={16} />, label: 'Pending', value: stats.pending, color: 'var(--warning)', bg: 'var(--warning-bg)' },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 12 }}>
        {cards.map((c, i) => (
          <motion.div
            key={c.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="stat-card"
            style={{ padding: '14px 16px', borderRadius: 12 }}
          >
            <div className="stat-icon" style={{ background: c.bg, color: c.color, width: 36, height: 36 }}>{c.icon}</div>
            <div className="stat-info">
              <h3 style={{ fontSize: 20 }}>{c.value}</h3>
              <p style={{ fontSize: 10 }}>{c.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
        <motion.div
          className="card"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          style={{ padding: '14px 16px' }}
        >
          <div className="flex-between" style={{ marginBottom: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-tertiary)' }}>
              <FiTrendingUp size={12} style={{ marginRight: 4 }} />Completion
            </span>
            <span style={{ fontSize: 13, fontWeight: 700 }}>{stats.completionPercent}%</span>
          </div>
          <div className="progress-bar" style={{ height: 4 }}>
            <motion.div
              className="progress-fill green"
              initial={{ width: 0 }}
              animate={{ width: `${stats.completionPercent}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </div>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <motion.div
            className="card"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            style={{ padding: '14px 16px', textAlign: 'center' }}
          >
            <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Weekly</div>
            <div style={{ fontSize: 20, fontWeight: 700 }}>{stats.weeklyScore}%</div>
            <div className="progress-bar" style={{ height: 3, marginTop: 6 }}>
              <motion.div
                className="progress-fill primary"
                initial={{ width: 0 }}
                animate={{ width: `${stats.weeklyScore}%` }}
                transition={{ duration: 0.6, delay: 0.3 }}
              />
            </div>
          </motion.div>
          <motion.div
            className="card"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            style={{ padding: '14px 16px', textAlign: 'center' }}
          >
            <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Monthly</div>
            <div style={{ fontSize: 20, fontWeight: 700 }}>{stats.monthlyScore}%</div>
            <div className="progress-bar" style={{ height: 3, marginTop: 6 }}>
              <motion.div
                className="progress-fill primary"
                initial={{ width: 0 }}
                animate={{ width: `${stats.monthlyScore}%` }}
                transition={{ duration: 0.6, delay: 0.35 }}
              />
            </div>
          </motion.div>
        </div>
      </div>

      <div style={{ fontSize: 11, color: 'var(--text-tertiary)', textAlign: 'center' }}>
        {stats.total} total tasks · {stats.completionPercent}% overall completion
      </div>
    </motion.div>
  );
}
