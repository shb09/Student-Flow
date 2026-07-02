import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCalendar, FiClock, FiChevronRight, FiChevronLeft } from 'react-icons/fi';
import API from '../../services/api';

export default function TaskTimeline() {
  const navigate = useNavigate();
  const [timeline, setTimeline] = useState(null);
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState({});

  useEffect(() => {
    API.get('/tasks/timeline').then(res => setTimeline(res.data.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const toggleSection = (key) => setCollapsed(prev => ({ ...prev, [key]: !prev[key] }));

  const sectionConfig = [
    { key: 'today', label: 'Today', icon: '🔴', color: 'var(--danger)' },
    { key: 'tomorrow', label: 'Tomorrow', icon: '🟡', color: 'var(--warning)' },
    { key: 'thisWeek', label: 'This Week', icon: '🟢', color: 'var(--success)' },
    { key: 'nextWeek', label: 'Next Week', icon: '🔵', color: 'var(--primary)' },
    { key: 'later', label: 'Later', icon: '⚪', color: 'var(--text-tertiary)' },
  ];

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h2 style={{ fontSize: 'var(--section)', fontWeight: 700, marginBottom: 16, letterSpacing: '-0.02em' }}>
        📅 Task Timeline
      </h2>

      {sectionConfig.map(({ key, label, icon, color }) => {
        const items = timeline?.[key] || [];
        return (
          <motion.div key={key} layout className="card" style={{ padding: '12px 16px', marginBottom: 8 }}>
            <div
              className="flex-between"
              style={{ cursor: 'pointer', userSelect: 'none' }}
              onClick={() => toggleSection(key)}
            >
              <div className="flex-center" style={{ gap: 8 }}>
                <span style={{ fontSize: 14 }}>{icon}</span>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{label}</span>
                <span style={{ fontSize: 11, padding: '1px 6px', borderRadius: 10, background: color + '18', color }}>{items.length}</span>
              </div>
              <motion.div animate={{ rotate: collapsed[key] ? -90 : 0 }}>
                <FiChevronRight size={14} style={{ color: 'var(--text-tertiary)' }} />
              </motion.div>
            </div>

            <AnimatePresence>
              {!collapsed[key] && items.length > 0 && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
                  <div style={{ marginTop: 8, display: 'grid', gap: 4 }}>
                    {items.map((task, i) => (
                      <motion.div
                        key={task._id}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.03 }}
                        className="timeline-item"
                        style={{ padding: '6px 8px', borderRadius: 8, cursor: 'pointer' }}
                        whileHover={{ background: 'var(--bg-tertiary)' }}
                        onClick={() => navigate(`/tasks/${task._id}`)}
                      >
                        <div className="timeline-dot" />
                        <div className="flex-between" style={{ gap: 8 }}>
                          <div>
                            <div style={{ fontSize: 13, fontWeight: 500 }}>{task.title}</div>
                            <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 1 }}>
                              {task.subject?.name && <>{task.subject.name} · </>}
                              {task.status?.replace(/_/g, ' ')}
                            </div>
                          </div>
                          {task.dueDate && (
                            <div style={{ fontSize: 10.5, color: 'var(--text-tertiary)', whiteSpace: 'nowrap' }}>
                              <FiClock size={9} style={{ marginRight: 3 }} />
                              {new Date(task.dueDate).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
              {!collapsed[key] && items.length === 0 && (
                <div style={{ fontSize: 12, color: 'var(--text-tertiary)', padding: '6px 0' }}>No tasks</div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
