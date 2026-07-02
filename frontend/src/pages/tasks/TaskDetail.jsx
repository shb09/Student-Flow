import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  FiArrowLeft, FiDownload, FiClock, FiUser, FiBookOpen, FiAward, FiPaperclip,
  FiCalendar, FiTag, FiCheckCircle, FiRefreshCw, FiLink, FiYoutube, FiGithub,
  FiGlobe, FiExternalLink, FiStar, FiBarChart2, FiSettings, FiPlus, FiTrash2,
} from 'react-icons/fi';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const STATUS_MAP = {
  not_started: { label: 'Not Started', color: 'var(--text-tertiary)', bg: 'var(--bg-tertiary)' },
  in_progress: { label: 'In Progress', color: 'var(--primary)', bg: 'var(--primary-bg)' },
  submitted: { label: 'Submitted', color: 'var(--info)', bg: 'var(--info-bg)' },
  late_submission: { label: 'Late Submission', color: 'var(--warning)', bg: 'var(--warning-bg)' },
  reviewed: { label: 'Reviewed', color: 'var(--success)', bg: 'var(--success-bg)' },
  graded: { label: 'Graded', color: '#A78BFA', bg: '#A78BFA18' },
};

const CATEGORY_LABELS = {
  theory: '📖 Theory', laboratory: '🧪 Lab', assignment: '📝 Assignment',
  mini_project: '🔬 Mini Project', major_project: '🏗️ Major Project',
  quiz: '❓ Quiz', viva: '🎤 Viva', workshop: '🔧 Workshop', seminar: '📊 Seminar',
  exam_preparation: '📚 Exam Prep', todo: '✅ Todo', reminder: '🔔 Reminder',
  goal: '🎯 Goal', habit: '🔄 Habit',
};

const RESOURCE_ICONS = {
  youtube: '▶️', drivelink: '☁️', github: '🐙', website: '🌐',
  reference: '📚', pdf: '📄', docx: '📝', pptx: '📊', image: '🖼️',
};

const RESOURCE_LINKS = {
  youtube: (url) => url?.includes('youtube') || url?.includes('youtu.be'),
  drivelink: (url) => url?.includes('drive.google'),
  github: (url) => url?.includes('github'),
};

const REMINDER_LABELS = { '3d': '3 days', '1d': '1 day', '6h': '6 hours', '1h': '1 hour' };

const DIFFICULTY_COLORS = { easy: 'var(--success)', medium: 'var(--warning)', hard: 'var(--danger)', expert: '#FF4444' };

export default function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(false);

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    API.get(`/tasks/${id}`).then(res => {
      setTask(res.data.data);
      setIsBookmarked(res.data.data.bookmarkedBy?.includes(user?._id));
    }).catch(() => { toast.error('Task not found'); navigate('/tasks'); })
    .finally(() => setLoading(false));
  }, [id]);

  const handleStatusUpdate = async (status) => {
    setStatusUpdating(true);
    try {
      await API.post(`/tasks/${id}/status`, { status });
      setTask(prev => ({ ...prev, status }));
      toast.success(`Status: ${STATUS_MAP[status].label}`);
    } catch { toast.error('Failed to update status'); }
    finally { setStatusUpdating(false); }
  };

  const handleBookmark = async () => {
    try {
      const res = await API.post(`/tasks/${id}/bookmark`);
      setIsBookmarked(res.data.bookmarked);
      toast.success(res.data.bookmarked ? 'Bookmarked' : 'Removed bookmark');
    } catch { toast.error('Failed'); }
  };

  const handleProgressUpdate = async (progress) => {
    try {
      await API.put(`/tasks/${id}`, { progress });
      setTask(prev => ({ ...prev, progress }));
    } catch {}
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;
  if (!task) return null;

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date();
  const latestSolution = task.solutions?.[task.solutions.length - 1];
  const statusInfo = STATUS_MAP[task.status] || STATUS_MAP.not_started;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: 820 }}>
      {/* Header */}
      <div className="flex-between" style={{ marginBottom: 20, flexWrap: 'wrap', gap: 8 }}>
        <div className="flex-center" style={{ gap: 10 }}>
          <motion.button className="btn btn-ghost btn-sm" whileTap={{ scale: 0.95 }} onClick={() => navigate('/tasks')}>
            <FiArrowLeft size={13} /> Back
          </motion.button>
          <h1 style={{ fontSize: 'var(--card-title)', fontWeight: 700 }}>{task.title}</h1>
          {task.isPersonal && <span className="chip" style={{ fontSize: 10 }}>👤 Personal</span>}
        </div>
        <div className="flex-center" style={{ gap: 6 }}>
          <motion.button
            className={`btn btn-sm ${isBookmarked ? 'btn-primary' : 'btn-ghost'}`}
            whileTap={{ scale: 0.95 }}
            onClick={handleBookmark}
          >
            {isBookmarked ? '★ Bookmarked' : '☆ Bookmark'}
          </motion.button>
        </div>
      </div>

      <div style={{ display: 'grid', gap: 16 }}>
        {/* Main Info Card */}
        <motion.div className="card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          {/* Badges */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
            <span style={{ padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 600, background: statusInfo.bg, color: statusInfo.color }}>
              {statusInfo.label}
            </span>
            <span style={{ padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 600, background: 'var(--primary-bg)', color: 'var(--primary)' }}>
              {CATEGORY_LABELS[task.category] || task.category}
            </span>
            {task.priority && (
              <span style={{
                padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                background: task.priority === 'critical' ? '#FF444418' : 'var(--danger-bg)',
                color: task.priority === 'critical' ? '#FF4444' : 'var(--danger)',
              }}>
                {task.priority.toUpperCase()}
              </span>
            )}
            {task.difficulty && (
              <span style={{
                padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                background: `${DIFFICULTY_COLORS[task.difficulty]}18`,
                color: DIFFICULTY_COLORS[task.difficulty],
              }}>
                {task.difficulty.toUpperCase()}
              </span>
            )}
            {task.totalMarks && (
              <span className="flex-center" style={{ padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 600, background: 'var(--success-bg)', color: 'var(--success)' }}>
                <FiAward size={11} /> {task.totalMarks} marks
              </span>
            )}
            {task.subject?.subjectType && (
              <span className="flex-center" style={{
                padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                background: task.subject.subjectType === 'lab' ? 'var(--info-bg)' : 'var(--highlight-bg)',
                color: task.subject.subjectType === 'lab' ? 'var(--info)' : 'var(--highlight)',
              }}>
                {task.subject.subjectType === 'lab' ? '🧪 Lab' : '📖 Theory'}
              </span>
            )}
          </div>

          {/* Metadata Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 10, marginBottom: 16 }}>
            {task.subject && (
              <div>
                <div style={{ fontSize: 10, color: 'var(--text-tertiary)', marginBottom: 2, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Subject</div>
                <div className="flex-center" style={{ gap: 5, fontSize: 13, color: 'var(--text-secondary)' }}>
                  <FiBookOpen size={11} /> {task.subject.name}
                </div>
              </div>
            )}
            {task.faculty && (
              <div>
                <div style={{ fontSize: 10, color: 'var(--text-tertiary)', marginBottom: 2, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Faculty</div>
                <div className="flex-center" style={{ gap: 5, fontSize: 13, color: 'var(--text-secondary)' }}>
                  <FiUser size={11} /> {task.faculty}
                </div>
              </div>
            )}
            {task.dueDate && (
              <div>
                <div style={{ fontSize: 10, color: 'var(--text-tertiary)', marginBottom: 2, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Due Date</div>
                <div className="flex-center" style={{ gap: 5, fontSize: 13, color: isOverdue ? 'var(--danger)' : 'var(--text-secondary)' }}>
                  <FiCalendar size={11} />
                  {new Date(task.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  {task.dueTime && <span>at {task.dueTime}</span>}
                  {isOverdue && <span style={{ fontWeight: 600, fontSize: 10 }}>OVERDUE</span>}
                </div>
              </div>
            )}
            {task.estimatedDuration && (
              <div>
                <div style={{ fontSize: 10, color: 'var(--text-tertiary)', marginBottom: 2, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Duration</div>
                <div className="flex-center" style={{ gap: 5, fontSize: 13, color: 'var(--text-secondary)' }}>
                  <FiClock size={11} /> {task.estimatedDuration} min
                </div>
              </div>
            )}
            {task.createdBy && (
              <div>
                <div style={{ fontSize: 10, color: 'var(--text-tertiary)', marginBottom: 2, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Created By</div>
                <div className="flex-center" style={{ gap: 5, fontSize: 13, color: 'var(--text-secondary)' }}>
                  <FiUser size={11} /> {task.createdBy.name}
                </div>
              </div>
            )}
            {task.branch && (
              <div>
                <div style={{ fontSize: 10, color: 'var(--text-tertiary)', marginBottom: 2, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Branch</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  <span className="chip">{task.branch}</span>
                </div>
              </div>
            )}
          </div>

          {/* Description */}
          {task.description && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 10, color: 'var(--text-tertiary)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Description</div>
              <div style={{ fontSize: 13.5, color: 'var(--text)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
                {task.description}
              </div>
            </div>
          )}

          {/* Progress */}
          <div style={{ marginBottom: 12 }}>
            <div className="flex-between" style={{ marginBottom: 4 }}>
              <span style={{ fontSize: 10, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Progress</span>
              <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-tertiary)' }}>{task.progress || 0}%</span>
            </div>
            <div style={{ height: 6, borderRadius: 3, background: 'var(--bg-tertiary)', overflow: 'hidden', cursor: 'pointer' }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${task.progress || 0}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                style={{ height: '100%', borderRadius: 3, background: 'linear-gradient(90deg, var(--primary), var(--highlight))' }}
              />
            </div>
            {!isAdmin && (
              <div style={{ display: 'flex', gap: 4, marginTop: 6 }}>
                {[0, 25, 50, 75, 100].map(p => (
                  <motion.button
                    key={p}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleProgressUpdate(p)}
                    style={{
                      padding: '2px 0', flex: 1, borderRadius: 6, fontSize: 10, fontWeight: 600,
                      background: (task.progress || 0) >= p ? 'var(--primary-bg)' : 'var(--bg-tertiary)',
                      color: (task.progress || 0) >= p ? 'var(--primary)' : 'var(--text-tertiary)',
                      border: '1px solid', borderColor: (task.progress || 0) >= p ? 'var(--primary)' : 'var(--border)',
                      cursor: 'pointer', fontFamily: 'var(--font)',
                    }}
                  >
                    {p}%
                  </motion.button>
                ))}
              </div>
            )}
          </div>

          {/* Attachments */}
          {task.attachments?.length > 0 && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 10, color: 'var(--text-tertiary)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                📎 Attachments ({task.attachments.length})
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {task.attachments.map((a, i) => (
                  <span key={i} className="chip" style={{ cursor: 'default' }}>
                    <FiPaperclip size={11} /> {a.fileName}
                    {a.fileSize && <span style={{ opacity: 0.5 }}> ({(a.fileSize / 1024).toFixed(0)}KB)</span>}
                  </span>
                ))}
              </div>
            </div>
          )}
        </motion.div>

        {/* Learning Resources */}
        {task.learningResources?.length > 0 && (
          <motion.div className="card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-tertiary)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              📚 Learning Resources
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {task.learningResources.map((res, i) => (
                <motion.a
                  key={i}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '10px 12px', borderRadius: 10,
                    background: 'var(--bg-tertiary)', textDecoration: 'none',
                    color: 'var(--text)', transition: 'all 0.2s ease',
                  }}
                  whileHover={{ x: 4, background: 'var(--primary-bg)' }}
                >
                  <span style={{ fontSize: 16, width: 24, textAlign: 'center' }}>
                    {RESOURCE_ICONS[res.type] || '📄'}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {res.label || res.url}
                    </div>
                    <div style={{ fontSize: 10.5, color: 'var(--text-tertiary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {res.url}
                    </div>
                  </div>
                  <FiExternalLink size={13} style={{ color: 'var(--text-tertiary)', flexShrink: 0 }} />
                </motion.a>
              ))}
            </div>
          </motion.div>
        )}

        {/* Reminders */}
        {task.reminderSettings?.length > 0 && (
          <motion.div className="card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-tertiary)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              🔔 Reminders
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {task.reminderSettings.map(r => (
                <div key={r.key} className="chip" style={{ background: 'var(--primary-bg)', color: 'var(--primary)', fontSize: 11 }}>
                  {REMINDER_LABELS[r.key] || r.key}
                  {r.email && ' ✉️'}
                  {r.inApp && ' 🔔'}
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Status Update (students) */}
        {!isAdmin && (
          <motion.div className="card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-tertiary)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Update Status
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {Object.entries(STATUS_MAP).map(([key, val]) => {
                if (key === 'graded') return null;
                const disabled = statusUpdating || (task.status === 'submitted' && key !== 'submitted');
                return (
                  <motion.button
                    key={key}
                    className={`btn btn-xs ${task.status === key ? 'btn-primary' : 'btn-ghost'}`}
                    whileTap={{ scale: 0.95 }}
                    style={task.status === key ? {} : { color: val.color, background: val.bg, opacity: disabled ? 0.5 : 1 }}
                    onClick={() => !disabled && handleStatusUpdate(key)}
                    disabled={disabled}
                  >
                    {val.label}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Official Solution */}
        {task.solutionPublished && latestSolution && (
          <motion.div
            className="card"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.15, type: 'spring', stiffness: 120, damping: 16 }}
            style={{ position: 'relative', overflow: 'hidden', border: '1px solid var(--primary-bg)' }}
          >
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg, var(--primary), var(--highlight))' }} />
            <div className="flex-between" style={{ marginBottom: 12 }}>
              <div className="flex-center" style={{ gap: 8 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--primary-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>
                  📄
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>Official Solution</div>
                  <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>
                    v{latestSolution.version} · {latestSolution.uploadedBy?.name || 'Admin'}
                  </div>
                </div>
              </div>
              <div className="flex-center" style={{ gap: 6 }}>
                {task.solutions?.length > 1 && (
                  <span style={{ fontSize: 10, padding: '2px 6px', borderRadius: 4, background: 'var(--bg-tertiary)', color: 'var(--text-tertiary)' }}>
                    Updated {new Date(task.solutionUpdatedAt).toLocaleDateString()}
                  </span>
                )}
                <motion.a
                  href={latestSolution.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary btn-sm"
                  whileTap={{ scale: 0.95 }}
                  style={{ textDecoration: 'none' }}
                >
                  <FiDownload size={12} /> {latestSolution.fileType === 'pdf' ? 'View PDF' : 'Download'}
                </motion.a>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 11, color: 'var(--text-tertiary)' }}>
              <FiTag size={11} />
              <span>{latestSolution.fileName}</span>
              {latestSolution.fileSize && <span>· {(latestSolution.fileSize / 1024).toFixed(1)} KB</span>}
              <span>· {new Date(latestSolution.uploadedAt).toLocaleString()}</span>
            </div>
          </motion.div>
        )}

        {/* All previous solutions */}
        {task.solutions?.length > 1 && (
          <motion.div className="card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-tertiary)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Solution History ({task.solutions.length} versions)
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {[...task.solutions].reverse().map((s, i) => (
                <div key={s._id} className="flex-between" style={{
                  padding: '8px 10px', borderRadius: 8, background: 'var(--bg-tertiary)', fontSize: 12,
                }}>
                  <div className="flex-center" style={{ gap: 8 }}>
                    <span style={{ fontWeight: 600, color: 'var(--primary)' }}>v{s.version}</span>
                    <span>{s.fileName}</span>
                    {s.fileSize && <span style={{ color: 'var(--text-tertiary)' }}>· {(s.fileSize / 1024).toFixed(0)}KB</span>}
                  </div>
                  <div className="flex-center" style={{ gap: 6 }}>
                    <span style={{ color: 'var(--text-tertiary)', fontSize: 10 }}>
                      {new Date(s.uploadedAt).toLocaleDateString()}
                    </span>
                    <motion.a
                      href={s.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileTap={{ scale: 0.9 }}
                      style={{ color: 'var(--primary)' }}
                    >
                      <FiDownload size={12} />
                    </motion.a>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Grade */}
        {task.grade !== undefined && task.grade !== null && (
          <motion.div className="card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            <div className="flex-center" style={{ gap: 10 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--success-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FiCheckCircle size={20} style={{ color: 'var(--success)' }} />
              </div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700 }}>
                  Grade: {task.grade}{task.totalMarks ? ` / ${task.totalMarks}` : ''}
                </div>
                {task.feedback && <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>{task.feedback}</div>}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
