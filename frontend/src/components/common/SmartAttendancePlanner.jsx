import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { FiTarget, FiTrendingUp, FiAward } from 'react-icons/fi';
import CountUp from 'react-countup';

const COLORS = {
  safe: 'var(--success)',
  moderate: 'var(--warning)',
  risk: 'var(--danger)',
};

function DualRing({ current, target, size = 100 }) {
  const stroke = 7;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const curOff = circ - (Math.min(current, 100) / 100) * circ;
  const tgtOff = circ - (Math.min(target, 100) / 100) * circ;
  const curColor = current >= 75 ? COLORS.safe : current >= 65 ? COLORS.moderate : COLORS.risk;

  return (
    <div style={{ width: size, height: size, position: 'relative', flexShrink: 0 }}>
      <svg width={size} height={size}>
        {/* Background track */}
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--bg-tertiary)" strokeWidth={stroke} />
        {/* Target ring (full circle, faint) */}
        <circle cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke="var(--text-tertiary)" strokeWidth={stroke} strokeDasharray={circ}
          strokeDashoffset={tgtOff} opacity={0.15} strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
        {/* Current ring */}
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={curColor} strokeWidth={stroke} strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: curOff }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
      }}>
        <span style={{ fontSize: size * 0.2, fontWeight: 700, color: curColor, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>
          <CountUp end={current} decimals={1} duration={1.5} />%
        </span>
        <span style={{ fontSize: size * 0.09, color: 'var(--text-tertiary)', marginTop: 1 }}>
          of {target}%
        </span>
      </div>
    </div>
  );
}

export default function SmartAttendancePlanner({ subjects, overall }) {
  const [targetPct, setTargetPct] = useState(75);

  const result = useMemo(() => {
    if (!overall) return null;
    const sessions = overall.totalSessions || 0;
    const present = overall.totalPresent || 0;
    const currentPct = sessions > 0 ? (present / sessions) * 100 : 0;

    if (currentPct >= targetPct) {
      const canSkip = Math.floor((present - (targetPct / 100) * sessions) / (targetPct / 100));
      return { status: 'safe', currentPct, canSkip: Math.max(0, canSkip), need: 0 };
    }

    // Need classes to reach target: (present + need) / (sessions + need) >= target/100
    // need = ceil((target * sessions - 100 * present) / (100 - target))
    const need = Math.max(0, Math.ceil(((targetPct / 100) * sessions - present) / (1 - targetPct / 100)));
    return { status: 'needs_work', currentPct, need, canSkip: 0 };
  }, [overall, targetPct]);

  if (!overall || subjects.length === 0) return null;

  const prediction = !result ? '--' : result.currentPct >= 75 ? 'Healthy' : result.currentPct >= 65 ? 'Moderate' : 'Critical';

  return (
    <motion.div
      className="card"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ marginBottom: 20 }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
        <DualRing current={result?.currentPct || 0} target={targetPct} size={100} />

        <div style={{ flex: 1, minWidth: 160 }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>🎯 Smart Planner</div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 8 }}>
            {[
              { label: 'Current', value: `${(result?.currentPct || 0).toFixed(1)}%`, color: COLORS[overall?.status] || 'var(--text)' },
              { label: 'Target', value: `${targetPct}%`, color: 'var(--primary)' },
              { label: 'Prediction', value: prediction, color: prediction === 'Healthy' ? COLORS.safe : prediction === 'Moderate' ? COLORS.moderate : COLORS.risk },
            ].map((item) => (
              <div key={item.label}>
                <div style={{ fontSize: 9, color: 'var(--text-tertiary)', fontWeight: 600 }}>{item.label}</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: item.color }}>{item.value}</div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {[65, 75, 80, 85, 90].map((p) => (
              <motion.button
                key={p}
                whileTap={{ scale: 0.93 }}
                onClick={() => setTargetPct(p)}
                style={{
                  padding: '3px 10px', borderRadius: 12, fontSize: 10, fontWeight: 600,
                  border: `1.5px solid ${targetPct === p ? 'var(--primary)' : 'var(--border)'}`,
                  background: targetPct === p ? 'var(--primary-bg)' : 'transparent',
                  color: targetPct === p ? 'var(--primary)' : 'var(--text-secondary)',
                  cursor: 'pointer', transition: 'all 0.15s',
                }}
              >
                {p}%
              </motion.button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 16, marginTop: 8, fontSize: 11, color: 'var(--text-secondary)' }}>
            {result?.status === 'safe' ? (
              <span style={{ color: COLORS.safe, fontWeight: 600 }}>
                ✅ Safe — can skip {result.canSkip} class{result.canSkip !== 1 ? 'es' : ''}
              </span>
            ) : (
              <span style={{ color: COLORS.moderate, fontWeight: 600 }}>
                ⚠️ Need {result?.need || 0} more class{(result?.need || 0) !== 1 ? 'es' : ''}
              </span>
            )}
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.95 }}
          style={{
            padding: '10px 24px', borderRadius: 12,
            background: 'linear-gradient(135deg, var(--primary), var(--highlight))',
            color: '#fff', border: 'none', fontSize: 12, fontWeight: 600,
            cursor: 'pointer', whiteSpace: 'nowrap',
            boxShadow: '0 4px 20px var(--primary-glow)',
          }}
          onClick={() => {
            const el = document.querySelector('[data-attend-subject]');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }}
        >
          Generate Plan
        </motion.button>
      </div>
    </motion.div>
  );
}
