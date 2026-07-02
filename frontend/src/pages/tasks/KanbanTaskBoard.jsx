import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiClock, FiUser, FiPaperclip, FiSearch } from 'react-icons/fi';
import API from '../../services/api';
import GlassInput from '../../components/ui/GlassInput';

const COLUMNS = [
  { key: 'not_started', label: 'Not Started', color: '#8B5CF6', bg: 'rgba(139, 92, 246, 0.06)', cls: 'purple' },
  { key: 'in_progress', label: 'In Progress', color: '#3B82F6', bg: 'rgba(59, 130, 246, 0.06)', cls: 'blue' },
  { key: 'submitted', label: 'Submitted', color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.06)', cls: 'orange' },
  { key: 'completed', label: 'Completed', color: '#10B981', bg: 'rgba(16, 185, 129, 0.06)', cls: 'green' },
];

const categoryLabels = {
  theory: '📖 Theory', laboratory: '🧪 Lab', assignment: '📝 Assignment',
  mini_project: '🔬 Mini Project', major_project: '🏗️ Major Project',
  quiz: '❓ Quiz', viva: '🎤 Viva', workshop: '🔧 Workshop',
  seminar: '📊 Seminar', exam_preparation: '📚 Exam Prep',
};

function TaskCard({ task }) {
  const priorityKey = task.priority || 'medium';
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      whileHover={{ y: -3, boxShadow: '0 12px 36px rgba(0,0,0,0.15)' }}
      draggable
      onDragStart={(e) => { e.dataTransfer.setData('taskId', task._id); }}
      className="kanban-maximal-card"
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 8 }}>
        <div className={`kanban-maximal-card-priority ${priorityKey}`} style={{ height: 36 }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="kanban-maximal-card-title">
            {task.title}
          </div>
          {task.category && (
            <div className="kanban-maximal-card-category">
              {categoryLabels[task.category] || task.category}
            </div>
          )}
        </div>
        {/* Sticker emoji */}
        {task.priority === 'high' && <span style={{ fontSize: 16, opacity: 0.5, flexShrink: 0 }}>🔥</span>}
        {task.priority === 'critical' && <span style={{ fontSize: 16, opacity: 0.5, flexShrink: 0 }}>🚨</span>}
        {task.difficulty === 'easy' && <span style={{ fontSize: 16, opacity: 0.5, flexShrink: 0 }}>⭐</span>}
      </div>

      {task.description && (
        <div className="kanban-maximal-card-desc">
          {task.description}
        </div>
      )}

      <div className="kanban-maximal-card-footer">
        {task.dueDate && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <FiClock size={10} /> {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        )}
        {task.faculty && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <FiUser size={10} /> {task.faculty}
          </span>
        )}
        {(task.attachments?.length > 0 || task.solutions?.length > 0) && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <FiPaperclip size={10} /> {(task.attachments?.length || 0) + (task.solutions?.length || 0)}
          </span>
        )}
      </div>
    </motion.div>
  );
}

export default function KanbanTaskBoard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchTasks = useCallback(async () => {
    try {
      const res = await API.get('/tasks');
      setTasks(res.data.data || []);
    } catch {
      toast.error('Failed to load tasks');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const grouped = COLUMNS.map((col) => {
    const statuses = col.key === 'completed' ? ['reviewed', 'graded'] :
                     col.key === 'submitted' ? ['submitted', 'late_submission'] :
                     [col.key];
    const items = tasks.filter((t) => {
      const matchesStatus = statuses.includes(t.status);
      const matchesSearch = !search || t.title.toLowerCase().includes(search.toLowerCase());
      return matchesStatus && matchesSearch;
    });
    return { ...col, items };
  });

  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    if (!taskId) return;

    const actualStatus = targetStatus === 'completed' ? 'reviewed' : targetStatus === 'submitted' ? 'submitted' : targetStatus;

    setTasks((prev) =>
      prev.map((t) => (t._id === taskId ? { ...t, status: actualStatus } : t))
    );

    try {
      await API.patch(`/tasks/${taskId}`, { status: actualStatus });
      toast.success('Task moved!');
    } catch {
      toast.error('Failed to update task');
      fetchTasks();
    }
  };

  const handleDragOver = (e) => e.preventDefault();

  if (loading) {
    return (
      <div className="loading" style={{ minHeight: 300 }}>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="page-header">
        <h1 style={{ fontSize: 'var(--heading)', fontWeight: 700, letterSpacing: '-0.02em' }}>
          📋 Kanban Board
        </h1>
        <p className="text-muted" style={{ fontSize: 13 }}>Drag and drop to update task status</p>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16, alignItems: 'center' }}>
        <GlassInput type="text" placeholder="Search tasks..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ flex: 1, maxWidth: 320 }} />
        <span className="text-muted" style={{ fontSize: 12 }}>{tasks.length} total</span>
      </div>

      <div className="kanban-maximal">
        {grouped.map((col) => (
          <div
            key={col.key}
            onDrop={(e) => handleDrop(e, col.key)}
            onDragOver={handleDragOver}
            className={`kanban-maximal-column ${col.cls}`}
          >
            <div className="kanban-maximal-column-header">
              <h3 className="kanban-maximal-column-title" style={{ color: col.color }}>
                <span className={`kanban-maximal-column-dot ${col.cls}`} />
                {col.label}
              </h3>
              <span className={`kanban-maximal-column-count ${col.cls}`}>
                {col.items.length}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <AnimatePresence>
                {col.items.length === 0 ? (
                  <motion.div key={`empty-${col.key}`}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    style={{ textAlign: 'center', padding: 28, color: 'var(--text-tertiary)', fontSize: 12, fontWeight: 500 }}
                  >
                    Drop tasks here
                  </motion.div>
                ) : (
                  col.items.map((task) => (
                    <TaskCard key={task._id} task={task} />
                  ))
                )}
              </AnimatePresence>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
