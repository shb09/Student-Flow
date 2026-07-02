import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiAward, FiCheckCircle, FiStar } from 'react-icons/fi';
import API from '../../services/api';

const BADGE_DEFS = {
  completed_10_tasks: { icon: '🎯', title: 'Task Crusher', desc: 'Completed 10 tasks', color: '#FF8A5B' },
  streak_7_days: { icon: '🔥', title: 'Weekly Warrior', desc: '7-day streak', color: '#F6C453' },
  streak_30_days: { icon: '💪', title: 'Monthly Legend', desc: '30-day streak', color: '#3DDC84' },
  never_missed_deadline: { icon: '⏰', title: 'Never Late', desc: 'Never missed a deadline', color: '#A78BFA' },
  top_performer: { icon: '👑', title: 'Top Performer', desc: 'Top of the class', color: '#FF8A5B' },
};

export default function Achievements() {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/achievements').then(res => setAchievements(res.data.data || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
      <h3 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 12 }}>
        <FiAward size={12} style={{ marginRight: 6 }} />Achievements ({achievements.length})
      </h3>
      {loading ? <div className="spinner" style={{ width: 20, height: 20, margin: '0 auto' }} /> : (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {achievements.length === 0 ? (
            <div style={{ fontSize: 12, color: 'var(--text-tertiary)', padding: '4px 0' }}>Complete tasks to unlock badges</div>
          ) : (
            achievements.map((a, i) => {
              const def = BADGE_DEFS[a.badge] || { icon: '🏅', title: a.title, desc: a.description, color: 'var(--primary)' };
              return (
                <motion.div
                  key={a._id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.06, type: 'spring', stiffness: 200, damping: 16 }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '6px 12px', borderRadius: 10, background: def.color + '12',
                    border: `1px solid ${def.color}22`,
                  }}
                >
                  <span style={{ fontSize: 20 }}>{def.icon}</span>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600 }}>{def.title}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>{def.desc}</div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      )}
    </motion.div>
  );
}
