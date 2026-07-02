import { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiSave, FiPlus, FiTrash2, FiUpload, FiLink, FiYoutube, FiGithub } from 'react-icons/fi';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import GlassInput from '../../components/ui/GlassInput';

const CATEGORIES = [
  { value: 'theory', label: '📖 Theory' },
  { value: 'laboratory', label: '🧪 Laboratory' },
  { value: 'assignment', label: '📝 Assignment' },
  { value: 'mini_project', label: '🔬 Mini Project' },
  { value: 'major_project', label: '🏗️ Major Project' },
  { value: 'quiz', label: '❓ Quiz' },
  { value: 'viva', label: '🎤 Viva' },
  { value: 'workshop', label: '🔧 Workshop' },
  { value: 'seminar', label: '📊 Seminar' },
  { value: 'exam_preparation', label: '📚 Exam Preparation' },
  { value: 'todo', label: '✅ Todo' },
  { value: 'reminder', label: '🔔 Reminder' },
  { value: 'goal', label: '🎯 Goal' },
  { value: 'habit', label: '🔄 Habit' },
];

const PRIORITIES = [
  { value: 'low', label: 'Low', color: 'var(--success)' },
  { value: 'medium', label: 'Medium', color: 'var(--warning)' },
  { value: 'high', label: 'High', color: 'var(--danger)' },
  { value: 'critical', label: 'Critical', color: '#FF4444' },
];

const DIFFICULTIES = [
  { value: '', label: 'Not set' },
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
  { value: 'expert', label: 'Expert' },
];

const REMINDER_PRESETS = [
  { key: '3d', label: '3 days before' },
  { key: '1d', label: '1 day before' },
  { key: '6h', label: '6 hours before' },
  { key: '1h', label: '1 hour before' },
];

const RESOURCE_TYPES = [
  { value: 'youtube', label: 'YouTube', icon: '▶️' },
  { value: 'drivelink', label: 'Google Drive', icon: '☁️' },
  { value: 'github', label: 'GitHub', icon: '🐙' },
  { value: 'website', label: 'Website', icon: '🌐' },
  { value: 'reference', label: 'Reference', icon: '📚' },
  { value: 'pdf', label: 'PDF', icon: '📄' },
  { value: 'docx', label: 'DOCX', icon: '📝' },
  { value: 'pptx', label: 'PPT', icon: '📊' },
  { value: 'image', label: 'Image', icon: '🖼️' },
];

export default function TaskForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const isEditing = Boolean(id);
  const isPersonalParam = searchParams.get('personal') === '1';
  const [submitting, setSubmitting] = useState(false);
  const [subjects, setSubjects] = useState([]);
  const [dragOver, setDragOver] = useState(false);

  const [form, setForm] = useState({
    title: '', description: '', subject: '', category: isPersonalParam ? 'todo' : 'assignment',
    faculty: '', totalMarks: '', dueDate: '', dueTime: '',
    priority: 'medium', estimatedDuration: '', difficulty: '',
    eligibleBranches: [], eligibleYears: [], eligibleSections: [],
    learningResources: [],
    reminderSettings: [],
    attachments: [],
    progress: 0,
  });

  const updateResource = (idx, field, value) => {
    setForm(prev => {
      const resources = [...prev.learningResources];
      resources[idx] = { ...resources[idx], [field]: value };
      return { ...prev, learningResources: resources };
    });
  };

  const addResource = () => {
    setForm(prev => ({
      ...prev,
      learningResources: [...prev.learningResources, { type: 'website', label: '', url: '' }],
    }));
  };

  const removeResource = (idx) => {
    setForm(prev => ({
      ...prev,
      learningResources: prev.learningResources.filter((_, i) => i !== idx),
    }));
  };

  const toggleReminder = (key) => {
    setForm(prev => {
      const exists = prev.reminderSettings.find(r => r.key === key);
      if (exists) {
        return { ...prev, reminderSettings: prev.reminderSettings.filter(r => r.key !== key) };
      }
      return { ...prev, reminderSettings: [...prev.reminderSettings, { key, email: true, inApp: true }] };
    });
  };

  const updateReminder = (key, field, value) => {
    setForm(prev => ({
      ...prev,
      reminderSettings: prev.reminderSettings.map(r =>
        r.key === key ? { ...r, [field]: value } : r
      ),
    }));
  };

  const handleAttachmentDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length === 0) return;
    setForm(prev => ({
      ...prev,
      attachments: [...prev.attachments, ...files.map(f => ({
        fileName: f.name,
        fileSize: f.size,
        fileType: f.name.split('.').pop(),
        url: URL.createObjectURL(f),
      }))],
    }));
  };

  useEffect(() => {
    if (!isPersonalParam) {
      API.get('/subjects').then(res => setSubjects(res.data?.data || [])).catch(() => {});
    }
    if (id) {
      API.get(`/tasks/${id}`).then(res => {
        const t = res.data.data;
        setForm({
          title: t.title || '', description: t.description || '',
          subject: t.subject?._id || '', category: t.category || 'assignment',
          faculty: t.faculty || '', totalMarks: t.totalMarks || '',
          dueDate: t.dueDate ? t.dueDate.split('T')[0] : '',
          dueTime: t.dueTime || '',
          priority: t.priority || 'medium', difficulty: t.difficulty || '',
          estimatedDuration: t.estimatedDuration || '',
          eligibleBranches: t.eligibleBranches || [],
          eligibleYears: t.eligibleYears || [],
          eligibleSections: t.eligibleSections || [],
          learningResources: t.learningResources || [],
          reminderSettings: t.reminderSettings || [],
          attachments: t.attachments || [],
          progress: t.progress || 0,
        });
      }).catch(() => toast.error('Failed to load task'));
    }
  }, [id]);

  const handleChange = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error('Title is required'); return; }
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        totalMarks: form.totalMarks ? Number(form.totalMarks) : undefined,
        estimatedDuration: form.estimatedDuration ? Number(form.estimatedDuration) : undefined,
        dueDate: form.dueDate || undefined,
        dueTime: form.dueTime || undefined,
        subject: form.subject || undefined,
        difficulty: form.difficulty || undefined,
        progress: Number(form.progress) || 0,
        isPersonal: isPersonalParam || !!form.isPersonal,
      };

      if (isEditing) {
        await API.put(`/tasks/${id}`, payload);
        toast.success('Task updated');
      } else {
        const res = await API.post('/tasks', payload);
        toast.success(isPersonalParam ? 'Personal task created' : `Task created! Assigned to ${res.data.assignedCount || 0} students`);
      }
      navigate('/tasks');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save task');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isPersonalParam && user?.role !== 'admin') {
    return <div className="empty-state"><h3>Access Denied</h3><p>Only admins can create academic tasks.</p></div>;
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: 820 }}>
      <div className="flex-between" style={{ marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 'var(--heading)', fontWeight: 700, letterSpacing: '-0.02em' }}>
            {isEditing ? '✏️ Edit Task' : isPersonalParam ? '👤 New Personal Task' : '📋 New Task'}
          </h1>
          <p className="text-muted" style={{ fontSize: 13, marginTop: 2 }}>
            {isEditing ? 'Update task details, resources, and solutions'
              : isPersonalParam ? 'Create a private task for yourself'
              : 'Create a new assignment for students'}
          </p>
        </div>
        <motion.button className="btn btn-ghost btn-sm" whileTap={{ scale: 0.95 }} onClick={() => navigate('/tasks')}>
          <FiArrowLeft size={13} /> Back
        </motion.button>
      </div>

      <motion.form
        onSubmit={handleSubmit}
        className="card"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div className="form-group" style={{ gridColumn: '1/-1', marginBottom: 0 }}>
            <GlassInput label="Task Title *" value={form.title} onChange={e => handleChange('title', e.target.value)} placeholder="Enter task title..." />
          </div>

          <div className="form-group" style={{ gridColumn: '1/-1', marginBottom: 0 }}>
            <GlassInput multiline rows={5} label="Description" value={form.description} onChange={e => handleChange('description', e.target.value)} placeholder="Write task description, instructions, requirements... (Markdown supported)" />
          </div>

          {!isPersonalParam && (
            <>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <GlassInput select label="Subject" options={[{value:'', label:'Select subject...'}, ...subjects.map(s => ({value: s._id, label: s.name}))]} value={form.subject} onChange={e => handleChange('subject', e.target.value)} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <GlassInput label="Faculty Name" value={form.faculty} onChange={e => handleChange('faculty', e.target.value)} placeholder="e.g. Dr. Smith" />
              </div>
            </>
          )}

          <div className="form-group" style={{ marginBottom: 0 }}>
            <GlassInput select label="Category" options={CATEGORIES.filter(c => isPersonalParam || c.value !== 'todo').map(c => ({value: c.value, label: c.label}))} value={form.category} onChange={e => handleChange('category', e.target.value)} />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <GlassInput select label="Priority" options={PRIORITIES.map(p => ({value: p.value, label: p.label}))} value={form.priority} onChange={e => handleChange('priority', e.target.value)} />
          </div>

          {!isPersonalParam && (
            <div className="form-group" style={{ marginBottom: 0 }}>
              <GlassInput select label="Difficulty" options={DIFFICULTIES.map(d => ({value: d.value, label: d.label}))} value={form.difficulty} onChange={e => handleChange('difficulty', e.target.value)} />
            </div>
          )}

          {!isPersonalParam && (
            <div className="form-group" style={{ marginBottom: 0 }}>
              <GlassInput type="number" label="Total Marks" min={0} value={form.totalMarks} onChange={e => handleChange('totalMarks', e.target.value)} placeholder="100" />
            </div>
          )}

          <div className="form-group" style={{ marginBottom: 0 }}>
            <GlassInput type="date" label="Due Date" value={form.dueDate} onChange={e => handleChange('dueDate', e.target.value)} />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <GlassInput type="time" label="Due Time" value={form.dueTime} onChange={e => handleChange('dueTime', e.target.value)} />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <GlassInput type="number" label="Est. Duration (min)" min={0} value={form.estimatedDuration} onChange={e => handleChange('estimatedDuration', e.target.value)} placeholder="60" />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <GlassInput type="range" label="Progress (%)" min={0} max={100} step={5} value={form.progress} onChange={e => handleChange('progress', Number(e.target.value))} />
            <span style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{form.progress}%</span>
          </div>

          {!isPersonalParam && (
            <>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <GlassInput label="Eligible Branches" placeholder="e.g. CSE, ECE (comma-separated)" value={form.eligibleBranches.join(', ')} onChange={e => handleChange('eligibleBranches', e.target.value.split(',').map(s => s.trim()).filter(Boolean))} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <GlassInput label="Eligible Years" placeholder="e.g. 1, 2, 3, 4 (comma-separated)" value={form.eligibleYears.join(', ')} onChange={e => handleChange('eligibleYears', e.target.value.split(',').map(s => Number(s.trim())).filter(n => !isNaN(n)))} />
              </div>
            </>
          )}
        </div>

        {/* Reminder Settings */}
        <div style={{ marginTop: 24 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-tertiary)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            🔔 Reminder Notifications
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {REMINDER_PRESETS.map(r => {
              const active = form.reminderSettings.find(rs => rs.key === r.key);
              return (
                <motion.div
                  key={r.key}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => toggleReminder(r.key)}
                  style={{
                    padding: '10px 14px', borderRadius: 10, cursor: 'pointer',
                    background: active ? 'var(--primary-bg)' : 'var(--bg-tertiary)',
                    border: '1px solid', borderColor: active ? 'var(--primary)' : 'var(--border)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div style={{ fontSize: 12.5, fontWeight: 500, marginBottom: 4 }}>{r.label}</div>
                  {active && (
                    <div style={{ display: 'flex', gap: 8, fontSize: 11 }}>
                      <GlassInput type="checkbox" label="Email" checked={active.email} onChange={e => { e.stopPropagation(); updateReminder(r.key, 'email', e.target.checked); }} />
                      <GlassInput type="checkbox" label="In-App" checked={active.inApp} onChange={e => { e.stopPropagation(); updateReminder(r.key, 'inApp', e.target.checked); }} />
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Learning Resources */}
        <div style={{ marginTop: 24 }}>
          <div className="flex-between" style={{ marginBottom: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              📚 Learning Resources
            </span>
            <motion.button type="button" className="btn btn-ghost btn-xs" whileTap={{ scale: 0.95 }} onClick={addResource}>
              <FiPlus size={11} /> Add Resource
            </motion.button>
          </div>
          <AnimatePresence>
            {form.learningResources.map((res, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8, overflow: 'hidden' }}
              >
                <GlassInput select options={RESOURCE_TYPES.map(t => ({value: t.value, label: t.label}))} value={res.type} onChange={e => updateResource(idx, 'type', e.target.value)} style={{ minWidth: 130 }} />
                <GlassInput placeholder="Label" value={res.label} onChange={e => updateResource(idx, 'label', e.target.value)} style={{ flex: 1 }} />
                <GlassInput placeholder="URL" value={res.url} onChange={e => updateResource(idx, 'url', e.target.value)} style={{ flex: 2 }} />
                <motion.button type="button" className="btn btn-ghost btn-sm" whileTap={{ scale: 0.9 }} onClick={() => removeResource(idx)} style={{ color: 'var(--danger)', padding: 6 }}>
                  <FiTrash2 size={13} />
                </motion.button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Attachments */}
        <div style={{ marginTop: 24 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-tertiary)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            📎 Attachments
          </div>
          <div
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleAttachmentDrop}
            style={{
              border: '2px dashed', borderColor: dragOver ? 'var(--primary)' : 'var(--border)',
              borderRadius: 12, padding: 24, textAlign: 'center',
              background: dragOver ? 'var(--primary-bg)' : 'transparent',
              transition: 'all 0.2s ease', cursor: 'pointer',
            }}
          >
            <FiUpload size={20} style={{ color: 'var(--text-tertiary)', marginBottom: 4 }} />
            <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>Drop files here or click to browse</div>
            <div style={{ fontSize: 10, color: 'var(--text-tertiary)', marginTop: 2, opacity: 0.6 }}>PDF, DOCX, PPTX, Images, ZIP</div>
          </div>
          {form.attachments.length > 0 && (
            <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {form.attachments.map((a, i) => (
                <span key={i} className="chip" style={{ cursor: 'default' }}>
                  {a.fileName} {a.fileSize && <span style={{ opacity: 0.5 }}>({(a.fileSize / 1024).toFixed(0)}KB)</span>}
                </span>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 24 }}>
          <motion.button type="button" className="btn btn-ghost" whileTap={{ scale: 0.95 }} onClick={() => navigate('/tasks')}>
            Cancel
          </motion.button>
          <motion.button type="submit" className="btn btn-primary" whileTap={{ scale: 0.95 }} disabled={submitting}>
            {submitting ? <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> : <FiSave size={14} />}
            {isEditing ? 'Update Task' : isPersonalParam ? 'Create Task' : 'Create Task'}
          </motion.button>
        </div>
      </motion.form>
    </motion.div>
  );
}
