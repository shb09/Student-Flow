import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiBell, FiPlus, FiTrash2, FiClock } from 'react-icons/fi';
import API from '../../services/api';
import GlassInput from '../ui/GlassInput';

const PRESETS = [
  { label: '10 min before', value: '10min', ms: 10 * 60 * 1000 },
  { label: '30 min before', value: '30min', ms: 30 * 60 * 1000 },
  { label: '1 hour before', value: '1hour', ms: 60 * 60 * 1000 },
  { label: '1 day before', value: '1day', ms: 24 * 60 * 60 * 1000 },
  { label: 'Custom', value: 'custom', ms: 0 },
];

export default function ReminderPanel({ taskId }) {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', preset: '10min', remindAt: '', emailReminder: false });

  useEffect(() => {
    API.get('/reminders').then(res => setReminders(res.data.data || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const createReminder = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error('Title required'); return; }
    try {
      let remindAt = form.remindAt;
      if (form.preset !== 'custom') {
        remindAt = new Date(Date.now() + (PRESETS.find(p => p.value === form.preset)?.ms || 0)).toISOString();
      }
      const res = await API.post('/reminders', {
        title: form.title,
        task: taskId || undefined,
        remindAt,
        preset: form.preset,
        emailReminder: form.emailReminder,
      });
      setReminders(prev => [...prev, res.data.data]);
      toast.success('Reminder set');
      setShowForm(false);
      setForm({ title: '', preset: '10min', remindAt: '', emailReminder: false });
    } catch { toast.error('Failed to create reminder'); }
  };

  const deleteReminder = async (id) => {
    try {
      await API.delete(`/reminders/${id}`);
      setReminders(prev => prev.filter(r => r._id !== id));
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <motion.div className="card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <div className="flex-between" style={{ marginBottom: 10 }}>
        <h3 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          <FiBell size={12} style={{ marginRight: 6 }} />Reminders
        </h3>
        <motion.button className="btn btn-ghost btn-xs" whileTap={{ scale: 0.9 }} onClick={() => setShowForm(!showForm)}>
          <FiPlus size={12} /> Add
        </motion.button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.form
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            onSubmit={createReminder}
            style={{ overflow: 'hidden', marginBottom: 8 }}
          >
            <GlassInput type="text" placeholder="Reminder title..." value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            <div style={{ display: 'flex', gap: 4, marginBottom: 6 }}>
              <GlassInput select options={PRESETS.map(p => ({ value: p.value, label: p.label }))} value={form.preset} onChange={e => setForm({ ...form, preset: e.target.value })} />
              {form.preset === 'custom' && (
                <GlassInput type="datetime-local" value={form.remindAt} onChange={e => setForm({ ...form, remindAt: e.target.value })} />
              )}
            </div>
            <div className="flex-center" style={{ gap: 6, marginBottom: 6 }}>
              <GlassInput type="checkbox" label="Email reminder" checked={form.emailReminder} onChange={e => setForm({ ...form, emailReminder: e.target.checked })} />
            </div>
            <motion.button type="submit" className="btn btn-primary btn-xs btn-block" whileTap={{ scale: 0.95 }}>Save Reminder</motion.button>
          </motion.form>
        )}
      </AnimatePresence>

      {loading ? <div className="spinner" style={{ width: 16, height: 16, margin: '8px auto' }} /> : (
        <div style={{ display: 'grid', gap: 4 }}>
          {reminders.length === 0 && <div style={{ fontSize: 12, color: 'var(--text-tertiary)', padding: '4px 0' }}>No reminders</div>}
          {reminders.slice(0, 5).map(r => (
            <motion.div key={r._id} layout className="flex-between" style={{ padding: '6px 8px', borderRadius: 6, background: 'var(--bg-tertiary)' }}>
              <div className="flex-center" style={{ gap: 6 }}>
                <FiClock size={11} style={{ color: 'var(--primary)' }} />
                <div>
                  <div style={{ fontSize: 12, fontWeight: 500 }}>{r.title}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>
                    {new Date(r.remindAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    {r.emailReminder && ' · 📧'}
                  </div>
                </div>
              </div>
              <motion.button className="btn btn-ghost btn-xs" whileTap={{ scale: 0.9 }} onClick={() => deleteReminder(r._id)} style={{ color: 'var(--text-tertiary)' }}>
                <FiTrash2 size={11} />
              </motion.button>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
