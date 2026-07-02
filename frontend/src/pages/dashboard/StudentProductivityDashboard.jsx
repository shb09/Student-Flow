import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import { FiClock, FiCheckSquare, FiCalendar, FiTrendingUp, FiTarget, FiAward, FiZap } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import API from '../../services/api';

const quotes = [
  { text: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
  { text: 'Don\'t watch the clock; do what it does. Keep going.', author: 'Sam Levenson' },
  { text: 'The only way to do great work is to love what you do.', author: 'Steve Jobs' },
  { text: 'Success is not final, failure is not fatal.', author: 'Winston Churchill' },
  { text: 'Believe you can and you\'re halfway there.', author: 'Theodore Roosevelt' },
  { text: 'Your limitation—it\'s only your imagination.', author: 'Unknown' },
  { text: 'Push yourself, because no one else is going to do it for you.', author: 'Unknown' },
  { text: 'Great things never come from comfort zones.', author: 'Unknown' },
  { text: 'Dream it. Wish it. Do it.', author: 'Unknown' },
  { text: 'The future depends on what you do today.', author: 'Mahatma Gandhi' },
];

const STREAK_KEY = 'focus_streak';

function getToday() {
  return new Date().toISOString().split('T')[0];
}

export default function StudentProductivityDashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [attendance, setAttendance] = useState(null);
  const [focusStats, setFocusStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [streak, setStreak] = useState(0);

  const quote = quotes[Math.floor(Math.random() * quotes.length)];

  useEffect(() => {
    const stored = localStorage.getItem(STREAK_KEY);
    if (stored) {
      try {
        const { date, count } = JSON.parse(stored);
        const today = getToday();
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
        if (date === today) {
          setStreak(count);
        } else if (date === yesterday) {
          setStreak(count);
        } else {
          setStreak(0);
          localStorage.setItem(STREAK_KEY, JSON.stringify({ date: today, count: 0 }));
        }
      } catch { setStreak(0); }
    }

    const storedStats = localStorage.getItem('focus-stats') || localStorage.getItem('pomodoro-stats');
    if (storedStats) {
      try { setFocusStats(JSON.parse(storedStats)); }
      catch {}
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const tasksRes = await API.get('/tasks');
        setTasks(tasksRes.data.data || []);
      } catch {}
      try {
        const attRes = await API.get('/attendance/stats');
        setAttendance(attRes.data.data);
      } catch {}
      setLoading(false);
    };
    fetchData();
  }, []);

  const now = new Date();
  const todayStr = getToday();
  const todayTasks = tasks.filter(t => {
    if (!t.dueDate) return false;
    return new Date(t.dueDate).toISOString().split('T')[0] === todayStr;
  });
  const overdueTasks = tasks.filter(t => {
    if (!t.dueDate || t.status === 'submitted' || t.status === 'reviewed' || t.status === 'graded') return false;
    return new Date(t.dueDate) < now;
  });
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress');
  const completedTasks = tasks.filter(t => ['submitted', 'reviewed', 'graded'].includes(t.status));
  const completionRate = tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;

  const totalSessions = focusStats?.totalSessions || focusStats?.sessions || 0;
  const totalMinutes = focusStats?.totalMinutes || focusStats?.focusedMinutes || 0;
  const weeklySessions = focusStats?.weeklySessions || 0;
  const todaySessions = focusStats?.todaySessions || focusStats?.dailyStreak || 0;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="page-header">
        <h1 style={{ fontSize: 'var(--heading)', fontWeight: 700, letterSpacing: '-0.02em' }}>
          <FiZap size={24} style={{ marginRight: 8 }} /> Productivity Hub
        </h1>
        <p className="text-muted" style={{ fontSize: 13 }}>Your study dashboard at a glance</p>
      </div>

      {/* Motivational Quote */}
      <motion.div
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        style={{
          padding: '16px 20px', borderRadius: 'var(--radius-lg)',
          background: 'var(--primary-bg)', border: '1px solid var(--primary-alpha)',
          marginBottom: 16, textAlign: 'center',
        }}
      >
        <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--primary)', fontStyle: 'italic', lineHeight: 1.5, marginBottom: 4 }}>
          "{quote.text}"
        </p>
        <p style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>— {quote.author}</p>
      </motion.div>

      {/* Quick Stats */}
      <div style={{
        display: 'grid', gap: 10,
        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
        marginBottom: 16,
      }}>
        {[
          { icon: <FiClock size={16} />, label: 'Today\'s Tasks', value: todayTasks.length, color: 'var(--primary)' },
          { icon: <FiTrendingUp size={16} />, label: 'In Progress', value: inProgressTasks.length, color: '#3B82F6' },
          { icon: <FiTarget size={16} />, label: 'Completed %', value: `${completionRate}%`, color: '#10B981' },
          { icon: <FiAward size={16} />, label: 'Streak', value: `${streak} days`, color: '#F59E0B' },
          { icon: <FiZap size={16} />, label: 'Focus Sessions', value: todaySessions, color: '#8B5CF6' },
          { icon: <FiCalendar size={16} />, label: 'Overdue', value: overdueTasks.length, color: overdueTasks.length > 0 ? 'var(--danger)' : 'var(--text-tertiary)' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.04 }}
            whileHover={{ y: -2, boxShadow: 'var(--shadow-md)' }}
            className="card"
            style={{ textAlign: 'center', padding: '14px 12px' }}
          >
            <div style={{ color: stat.color, marginBottom: 6, opacity: 0.8 }}>{stat.icon}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)', lineHeight: 1.2 }}>
              {typeof stat.value === 'number' ? <CountUp end={stat.value} duration={1} /> : stat.value}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 2 }}>{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Two-column layout */}
      <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))' }}>
        {/* Today's Tasks */}
        <motion.div className="card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <h3 style={{ fontSize: 'var(--card-title)', fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
            <FiCheckSquare size={14} /> Today's Tasks
          </h3>
          {todayTasks.length === 0 ? (
            <p className="text-muted text-sm">No tasks due today. Enjoy your day!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {todayTasks.map((task, i) => (
                <motion.div
                  key={task._id}
                  initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  style={{
                    padding: '10px 12px', borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-tertiary)', border: '1px solid var(--border)',
                    display: 'flex', alignItems: 'center', gap: 10,
                  }}
                >
                  <div style={{
                    width: 4, height: 28, borderRadius: 2, flexShrink: 0,
                    background: task.status === 'in_progress' ? '#3B82F6' :
                               task.status === 'submitted' ? '#8B5CF6' :
                               task.status === 'reviewed' || task.status === 'graded' ? '#10B981' :
                               'var(--text-tertiary)',
                  }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 500, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {task.title}
                    </div>
                    <div style={{ fontSize: 10.5, color: 'var(--text-tertiary)', textTransform: 'capitalize' }}>
                      {task.status?.replace('_', ' ')}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Focus Time Summary */}
        <motion.div className="card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <h3 style={{ fontSize: 'var(--card-title)', fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
            <FiClock size={14} /> Focus Time
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 12 }}>
            {[
              { label: 'Total Sessions', value: totalSessions, color: 'var(--primary)' },
              { label: 'Total Min', value: totalMinutes, color: '#10B981' },
              { label: 'This Week', value: weeklySessions, color: '#8B5CF6' },
            ].map((s) => (
              <div key={s.label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 700, color: s.color }}>
                  {s.value}
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>{s.label}</div>
              </div>
            ))}
          </div>
          {totalSessions === 0 && (
            <p className="text-muted text-sm">Start a Focus session to track your focus time</p>
          )}
        </motion.div>

        {/* Overdue Tasks */}
        {overdueTasks.length > 0 && (
          <motion.div className="card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <h3 style={{ fontSize: 'var(--card-title)', fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6, color: 'var(--danger)' }}>
              ⚠️ Overdue ({overdueTasks.length})
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {overdueTasks.slice(0, 5).map((task, i) => (
                <motion.div
                  key={task._id}
                  initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  style={{ padding: '8px 10px', borderRadius: 'var(--radius-sm)', background: 'var(--danger-bg)', fontSize: 12 }}
                >
                  {task.title}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Recent Activity */}
        <motion.div className="card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <h3 style={{ fontSize: 'var(--card-title)', fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
            <FiTrendingUp size={14} /> Recent Activity
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {tasks.slice(0, 5).map((task, i) => (
              <motion.div
                key={task._id}
                initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                style={{ fontSize: 12, color: 'var(--text-secondary)', padding: '6px 0', borderBottom: '1px solid var(--border)' }}
              >
                <span style={{ fontWeight: 500, color: 'var(--text)' }}>{task.title}</span>
                <span className="text-muted" style={{ fontSize: 10, marginLeft: 6 }}>
                  — {task.status?.replace('_', ' ')} · {new Date(task.updatedAt || task.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
