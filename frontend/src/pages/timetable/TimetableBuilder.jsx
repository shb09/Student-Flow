import { motion } from 'framer-motion';

export default function TimetableBuilder() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        minHeight: '60vh', textAlign: 'center', padding: 40,
      }}
    >
      <div style={{
        width: 80, height: 80, borderRadius: 20,
        background: 'var(--glass-bg)', backdropFilter: 'blur(22px) saturate(180%)',
        border: '1px solid var(--glass-border)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 36, marginBottom: 20,
      }}>
        📅
      </div>
      <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Timetable Module</h2>
      <p style={{ fontSize: 14, color: 'var(--text-secondary)', maxWidth: 400, lineHeight: 1.6 }}>
        Currently under redesign. Coming soon.
      </p>
      <div style={{
        marginTop: 24, padding: '12px 24px', borderRadius: 12,
        background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)',
        fontSize: 12, color: 'var(--warning)',
      }}>
        Attendance is now independent of the Timetable
      </div>
    </motion.div>
  );
}
