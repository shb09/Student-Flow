import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronLeft, FiChevronRight, FiClock } from 'react-icons/fi';
import API from '../../services/api';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

export default function TaskCalendar() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [loading, setLoading] = useState(true);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  useEffect(() => {
    API.get('/tasks').then(res => setTasks(res.data.data || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const tasksByDate = {};
  tasks.forEach(task => {
    if (task.dueDate) {
      const key = new Date(task.dueDate).toDateString();
      if (!tasksByDate[key]) tasksByDate[key] = [];
      tasksByDate[key].push(task);
    }
  });

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const today = new Date();

  const selectedDateTasks = selectedDate ? tasksByDate[selectedDate.toDateString()] || [] : [];

  const calendarDays = [];
  for (let i = 0; i < firstDay; i++) calendarDays.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    calendarDays.push(date);
  }

  return (
    <motion.div
      className="card"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' }}
    >
      <div className="flex-between" style={{ marginBottom: 14 }}>
        <div className="flex-center" style={{ gap: 8 }}>
          <motion.button className="btn btn-ghost btn-xs" whileTap={{ scale: 0.9 }} onClick={prevMonth}>
            <FiChevronLeft size={14} />
          </motion.button>
          <h3 style={{ fontSize: 14, fontWeight: 600, minWidth: 140, textAlign: 'center' }}>
            {MONTHS[month]} {year}
          </h3>
          <motion.button className="btn btn-ghost btn-xs" whileTap={{ scale: 0.9 }} onClick={nextMonth}>
            <FiChevronRight size={14} />
          </motion.button>
        </div>
        <motion.button className="btn btn-ghost btn-xs" whileTap={{ scale: 0.95 }} onClick={() => setCurrentDate(new Date())}>
          Today
        </motion.button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2, marginBottom: 4 }}>
        {DAYS.map(d => <div key={d} style={{ textAlign: 'center', fontSize: 10, fontWeight: 600, color: 'var(--text-tertiary)', padding: '4px 0' }}>{d}</div>)}
        {calendarDays.map((date, i) => {
          if (!date) return <div key={`e-${i}`} />;
          const dateStr = date.toDateString();
          const dayTasks = tasksByDate[dateStr] || [];
          const isToday = date.toDateString() === today.toDateString();
          const isSelected = selectedDate && date.toDateString() === selectedDate.toDateString();

          return (
            <motion.button
              key={dateStr}
              whileTap={{ scale: 0.9 }}
              onClick={() => setSelectedDate(date)}
              style={{
                textAlign: 'center', padding: '6px 0', borderRadius: 8, border: 'none',
                background: isSelected ? 'var(--primary)' : isToday ? 'var(--primary-bg)' : 'transparent',
                color: isSelected ? 'white' : isToday ? 'var(--primary)' : 'var(--text-secondary)',
                cursor: 'pointer', fontSize: 12.5, fontWeight: isToday ? 700 : 500,
                fontFamily: 'var(--font)', position: 'relative',
                transition: 'background 0.15s, color 0.15s',
              }}
              whileHover={{ background: isSelected ? 'var(--primary)' : 'var(--bg-tertiary)' }}
            >
              {date.getDate()}
              {dayTasks.length > 0 && (
                <span style={{
                  position: 'absolute', bottom: 1, left: '50%', transform: 'translateX(-50%)',
                  width: 4, height: 4, borderRadius: '50%',
                  background: isSelected ? 'rgba(255,255,255,0.7)' : 'var(--primary)',
                }} />
              )}
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence>
        {selectedDate && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            style={{ overflow: 'hidden' }}
          >
            <div className="divider" style={{ margin: '10px 0 8px' }} />
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-tertiary)', marginBottom: 8 }}>
              {selectedDate.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
            </div>
            {selectedDateTasks.length === 0 ? (
              <div style={{ fontSize: 12, color: 'var(--text-tertiary)', padding: '4px 0' }}>No tasks due</div>
            ) : (
              selectedDateTasks.map(task => (
                <motion.div
                  key={task._id}
                  layout
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  style={{ padding: '6px 8px', marginBottom: 4, borderRadius: 8, cursor: 'pointer' }}
                  whileHover={{ background: 'var(--bg-tertiary)' }}
                  onClick={() => navigate(`/tasks/${task._id}`)}
                >
                  <div className="flex-center" style={{ gap: 6 }}>
                    <span style={{
                      width: 6, height: 6, borderRadius: '50%', flexShrink: 0,
                      background: task.priority === 'critical' ? '#FF4444' : task.priority === 'high' ? 'var(--danger)' : task.priority === 'medium' ? 'var(--warning)' : 'var(--success)',
                    }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 500 }}>{task.title}</div>
                      <div style={{ fontSize: 10.5, color: 'var(--text-tertiary)' }}>
                        {task.subject?.name} · {task.status?.replace(/_/g, ' ')}
                        {task.dueTime && <span> · {task.dueTime}</span>}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
