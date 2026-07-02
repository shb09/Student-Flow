import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CountUp from 'react-countup';
import toast from 'react-hot-toast';
import { FiCalendar, FiBarChart2, FiCpu, FiTrendingUp, FiAward } from 'react-icons/fi';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import API from '../../services/api';
import './attendance.css';

function statusClass(pct) {
  if (pct >= 75) return 'safe';
  if (pct >= 65) return 'warning';
  return 'danger';
}

function getStatusLabel(pct) {
  if (pct >= 75) return { label: 'Safe', cls: 'safe' };
  if (pct >= 65) return { label: 'Moderate', cls: 'warning' };
  return { label: 'Risk', cls: 'danger' };
}

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: (i) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.04, type: 'spring', stiffness: 300, damping: 24 },
  }),
};



export default function AttendancePage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [sessions, setSessions] = useState([]);
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [simResult, setSimResult] = useState(null);
  const [simLoading, setSimLoading] = useState(false);
  const [simExpanded, setSimExpanded] = useState(false);
  const [sim, setSim] = useState({
    currentPresentUnits: 0,
    currentTotalUnits: 0,
    targetPercentage: 75,
    futureTheoryPresent: 0,
    futureTheoryAbsent: 0,
    futureLab3Present: 0,
    futureLab3Absent: 0,
    futureLab4Present: 0,
    futureLab4Absent: 0,
  });

  const fetchData = async (silent) => {
    if (!silent) setLoading(true);
    try {
      const [sessRes, histRes, statsRes] = await Promise.all([
        API.get('/attendance/today').catch(() => ({ data: { data: [] } })),
        API.get('/attendance/history').catch(() => ({ data: { data: [] } })),
        API.get('/attendance/stats').catch(() => ({ data: { data: null } })),
      ]);
      setSessions(sessRes.data?.data || []);
      setHistory(histRes.data?.data || []);
      const s = statsRes.data?.data || null;
      setStats(s);
      if (s?.overall) {
        setSim(f => ({ ...f, currentPresentUnits: s.overall.totalPresentUnits || 0, currentTotalUnits: s.overall.totalUnits || 0 }));
      }
    } catch {
      toast.error('Failed to load attendance data');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const refreshData = useCallback(() => fetchData(true), []);

  useEffect(() => { fetchData(false); }, []);

  const handleMark = async (sessionId, status) => {
    try {
      const payload = { sessionId, status };
      const res = await API.post('/attendance/mark', payload);
      toast.success(res.data?.message || `Marked as ${status}`);
      refreshData();
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to mark attendance';
      console.error('[Attendance] Mark error:', err?.response?.data || err.message);
      toast.error(msg);
    }
  };

  const runSimulator = async () => {
    setSimLoading(true);
    try {
      const res = await API.post('/attendance/simulate', sim);
      setSimResult(res.data?.data || null);
      setSimExpanded(true);
    } catch {
      toast.error('Simulation failed');
    } finally {
      setSimLoading(false);
    }
  };

  const tabs = [
    { key: 'overview', label: 'Overview', icon: FiCalendar },
    { key: 'analytics', label: 'Analytics', icon: FiBarChart2 },
    { key: 'simulator', label: 'Simulator', icon: FiCpu },
  ];

  if (loading) return (
    <div className="attendance-page">
      {[1, 2, 3].map(i => (
        <div key={i} className="skeleton" style={{ width: '100%', height: i === 1 ? 100 : 160, marginBottom: 12 }} />
      ))}
    </div>
  );

  return (
    <div className="attendance-page">
      {/* HERO — same across all tabs */}
      <div className="attendance-hero">
        <div className="attendance-hero-top">
          <div>
            <div className="attendance-hero-date-label">Today</div>
            <div className="attendance-hero-date">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 64, fontWeight: 900, letterSpacing: '-4px', lineHeight: 0.9, color: 'var(--brutal-text)' }}>
              ATTENDANCE
            </div>
          </div>
        </div>
        <div className="attendance-hero-quote">
          ATTEND TODAY.
        </div>
        <div className="attendance-hero-quote-sub" style={{ marginTop: -4, marginBottom: 0 }}>
          ACHIEVE TOMORROW.
        </div>
      </div>

      {/* TABS */}
      <div className="attendance-tabs">
        {tabs.map(tab => {
          const isActive = activeTab === tab.key;
          return (
            <motion.button
              key={tab.key}
              whileTap={{ scale: 0.97 }}
              onClick={() => setActiveTab(tab.key)}
              className={`attendance-tab ${isActive ? 'active' : ''}`}
            >
              {tab.label}
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'overview' && (
          <OverviewTab key="overview" sessions={sessions} history={history} stats={stats} handleMark={handleMark} />
        )}
        {activeTab === 'analytics' && (
          <AnalyticsTab key="analytics" stats={stats} />
        )}
        {activeTab === 'simulator' && (
          <SimulatorTab key="simulator" sim={sim} setSim={setSim} simResult={simResult} simLoading={simLoading} simExpanded={simExpanded} runSimulator={runSimulator} />
        )}
      </AnimatePresence>
    </div>
  );
}

function OverviewTab({ sessions, history, stats, handleMark }) {
  const hasStats = stats?.overall && stats.subjects;
  const pct = stats?.overall?.percentage || 0;
  const pctCls = statusClass(pct);

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
      {/* STATS ROW */}
      <div className="attendance-stats">
        <div className="attendance-stat">
          <div className="attendance-stat-label">Subjects</div>
          <div className="attendance-stat-number">
            {stats?.subjects?.length || 0}
          </div>
          <div className="attendance-stat-sub">enrolled</div>
        </div>
        <div className="attendance-stat">
          <div className="attendance-stat-label">Percentage</div>
          <div className={`attendance-stat-number ${hasStats ? pctCls : ''}`}>
            {hasStats ? <CountUp end={pct} decimals={1} duration={1.2} /> : '--'}%
          </div>
          <div className="attendance-stat-sub">
            {hasStats ? `${stats.overall.totalPresentUnits}/${stats.overall.totalUnits} units` : 'no data'}
          </div>
        </div>
        <div className="attendance-stat">
          <div className="attendance-stat-label">Today</div>
          <div className="attendance-stat-number">
            {sessions.length}
          </div>
          <div className="attendance-stat-sub">class{sessions.length !== 1 ? 'es' : ''} scheduled</div>
        </div>
        <div className="attendance-stat">
          <div className="attendance-stat-label">Units</div>
          <div className="attendance-stat-number success">
            {hasStats ? stats.overall.totalUnits : 0}
          </div>
          <div className="attendance-stat-sub">total conducted</div>
        </div>
      </div>

      {/* TODAY'S SESSIONS */}
      <div>
        <div className="attendance-section-title">
          <FiCalendar size={14} /> Today's Sessions
        </div>
        {sessions.length === 0 ? (
          <div className="attendance-empty">
            <span className="attendance-empty-icon">📭</span>
            <div className="attendance-empty-text">No classes today.</div>
          </div>
        ) : (
          <div className="attendance-session-list">
            {sessions.map((s, i) => {
              const marked = s.myAttendance;
              const type = s.subject?.subjectType || s.type || 'Theory';
              const isLab = type === 'Laboratory';
              const weight = s.weight || 1;
              return (
                <motion.div
                  key={s._id} variants={itemVariants} custom={i}
                  initial="hidden" animate="visible" layout
                  className="attendance-session"
                >
                  <div className="attendance-session-icon">
                    {isLab ? '🔬' : '📘'}
                  </div>
                  <div className="attendance-session-body">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 4 }}>
                      <span className="attendance-session-title">{s.subject?.name || 'Class'}</span>
                      <span className="attendance-session-type-badge">{isLab ? 'Lab' : 'Theory'}</span>
                      <span style={{ fontSize: 10, fontWeight: 900, color: 'var(--brutal-text-tertiary)', letterSpacing: '1px' }}>
                        {weight} UNIT{weight > 1 ? 'S' : ''}
                      </span>
                    </div>
                    <div className="attendance-session-meta">
                      <span>{new Date(s.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      {s.startTime && <span>{s.startTime}{s.endTime ? ` \u2013 ${s.endTime}` : ''}</span>}
                      {s.faculty ? <span>{s.faculty}</span> : s.subject?.faculty ? <span>{s.subject.faculty}</span> : null}
                      {(s.building || s.subject?.building) ? <span>{s.building || s.subject.building}</span> : null}
                      {(s.room || s.subject?.room) ? <span>Room {s.room || s.subject.room}</span> : null}
                      {s.duration ? <span>{s.duration}</span> : null}
                    </div>
                    {s.notes && <div style={{ marginTop: 4, fontSize: 10, fontWeight: 600, color: 'var(--brutal-text-tertiary)' }}>{s.notes}</div>}
                  </div>
                  <div className="attendance-session-actions">
                    <div className="attendance-session-actions-row">
                      <motion.button whileTap={{ scale: 0.95 }}
                        onClick={() => handleMark(s._id, 'present')}
                        className={`attendance-btn attendance-btn-sm ${marked === 'present' ? 'attendance-btn-success' : 'attendance-btn-outline'}`}
                      >
                        ✓ Present
                      </motion.button>
                      <motion.button whileTap={{ scale: 0.95 }}
                        onClick={() => handleMark(s._id, 'absent')}
                        className={`attendance-btn attendance-btn-sm ${marked === 'absent' ? 'attendance-btn-danger' : 'attendance-btn-outline'}`}
                      >
                        ✗ Absent
                      </motion.button>
                    </div>
                    {marked && (
                      <span className="attendance-session-recorded">
                        ✓ Recorded
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* SUBJECTS */}
      <div>
        <div className="attendance-section-title">
          <FiAward size={14} /> Subjects
        </div>
        {stats?.subjects && stats.subjects.length > 0 ? (
          <div className="attendance-subject-grid">
            {stats.subjects.map((s, i) => {
              const p = s.percentage || 0;
              const cls = statusClass(p);
              const status = getStatusLabel(p);
              return (
                <motion.div key={s._id} variants={itemVariants} custom={i} initial="hidden" animate="visible"
                  className="attendance-subject-card"
                >
                  <div className="attendance-subject-card-header">
                    <span className="attendance-subject-name">{s.subject?.name || 'Unknown'}</span>
                    <span className="attendance-subject-type">{s.subject?.subjectType || 'Theory'}</span>
                  </div>
                  <div className="attendance-subject-pct-row">
                    <span className={`attendance-subject-pct ${cls}`}>
                      {p.toFixed(1)}%
                    </span>
                    <span className={`attendance-subject-badge ${status.cls}`}>
                      {status.label}
                    </span>
                  </div>
                  <div className="attendance-subject-details">
                    {s.presentUnits ?? 0}/{s.totalUnits ?? 0} units attended
                    <br />
                    {(s.totalUnits ?? 0) - (s.presentUnits ?? 0)} units missed
                  </div>
                  <div className="attendance-subject-progress">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(p, 100)}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                      className={`attendance-subject-progress-fill ${cls}`} />
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                    <button className="attendance-btn attendance-btn-sm attendance-btn-outline" style={{ flex: 1 }}>
                      View Details
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="attendance-empty">
            <span className="attendance-empty-icon">📚</span>
            <div className="attendance-empty-text">No subjects yet.</div>
          </div>
        )}
      </div>

      {/* RECENT ACTIVITY */}
      {history.length > 0 && (
        <div style={{ marginTop: 40 }}>
          <div className="attendance-section-title">
            <FiTrendingUp size={14} /> Recent Activity
          </div>
          <div className="attendance-history-list">
            {history.slice(0, 10).map((h, i) => (
              <motion.div key={h._id} variants={itemVariants} custom={i} initial="hidden" animate="visible"
                className="attendance-history-item"
              >
                <div className={`attendance-history-icon ${h.status === 'present' ? '' : 'absent'}`}>
                  {h.status === 'present' ? '✓' : '✗'}
                </div>
                <span style={{ fontWeight: 900, flex: 1, fontSize: 13 }}>{h.subject?.name || 'Unknown'}</span>
                <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--brutal-text-tertiary)' }}>{h.weight} UNIT{h.weight > 1 ? 'S' : ''}</span>
                <span style={{ color: 'var(--brutal-text-secondary)', fontSize: 10, fontWeight: 700 }}>
                  {new Date(h.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
                <span className={`attendance-subject-badge ${h.status === 'present' ? 'safe' : 'danger'}`} style={{ fontSize: 8 }}>
                  {h.status === 'present' ? 'Present' : 'Absent'}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}

function AnalyticsTab({ stats }) {
  if (!stats) return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
      <div className="attendance-empty">
        <span className="attendance-empty-icon">📊</span>
        <div className="attendance-empty-text">No attendance data yet.</div>
      </div>
    </motion.div>
  );

  const { overall, labVsTheory, subjects } = stats;
  const pct = overall?.percentage || 0;
  const pctCls = statusClass(pct);

  const pieData = [
    { name: 'Theory', value: labVsTheory?.theory?.totalUnits || 0, color: '#000000' },
    { name: 'Lab', value: labVsTheory?.laboratory?.totalUnits || 0, color: '#FF3B30' },
  ].filter(d => d.value > 0);

  const barData = (subjects || []).map(s => ({
    name: s.subject?.name?.split(' ').slice(0, 2).join(' ') || 'Unknown',
    Present: s.presentUnits || 0,
    Absent: s.absentUnits || 0,
    pct: s.percentage || 0,
  }));

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
      <div className="attendance-stats">
        <div className="attendance-stat">
          <div className="attendance-stat-label">Overall</div>
          <div className={`attendance-stat-number ${pctCls}`}>
            <CountUp end={pct} decimals={1} duration={1.2} />%
          </div>
          <div className="attendance-stat-sub">{overall?.totalPresentUnits ?? 0}/{overall?.totalUnits ?? 0} units</div>
        </div>
        <div className="attendance-stat">
          <div className="attendance-stat-label" style={{ color: '#000000' }}>Theory</div>
          <div className="attendance-stat-number" style={{ color: '#000000' }}>
            <CountUp end={labVsTheory?.theory?.percentage || 0} decimals={1} duration={1.2} />%
          </div>
          <div className="attendance-stat-sub">{labVsTheory?.theory?.presentUnits || 0}/{labVsTheory?.theory?.totalUnits || 0} units</div>
        </div>
        <div className="attendance-stat">
          <div className="attendance-stat-label" style={{ color: '#FF3B30' }}>Laboratory</div>
          <div className="attendance-stat-number" style={{ color: '#FF3B30' }}>
            <CountUp end={labVsTheory?.laboratory?.percentage || 0} decimals={1} duration={1.2} />%
          </div>
          <div className="attendance-stat-sub">{labVsTheory?.laboratory?.presentUnits || 0}/{labVsTheory?.laboratory?.totalUnits || 0} units</div>
        </div>
        <div className="attendance-stat">
          <div className="attendance-stat-label" style={{ color: '#16A34A' }}>Subjects</div>
          <div className="attendance-stat-number" style={{ color: '#16A34A' }}>
            {subjects?.length || 0}
          </div>
          <div className="attendance-stat-sub">enrolled</div>
        </div>
      </div>

      <div className="attendance-chart-grid">
        {pieData.length > 0 && (
          <motion.div variants={itemVariants} custom={0} initial="hidden" animate="visible" className="attendance-chart-card">
            <div className="attendance-chart-title">Theory vs Lab</div>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={95} paddingAngle={4} dataKey="value">
                  {pieData.map((entry, idx) => <Cell key={idx} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#FFFFFF', border: '3px solid #000000', borderRadius: 0, fontSize: 12, boxShadow: '6px 6px 0 rgba(0,0,0,0.15)' }} />
                <Legend formatter={(value) => <span style={{ fontWeight: 900, fontSize: 10, color: '#444', letterSpacing: '1px', textTransform: 'uppercase' }}>{value}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {barData.length > 0 && (
          <motion.div variants={itemVariants} custom={1} initial="hidden" animate="visible" className="attendance-chart-card">
            <div className="attendance-chart-title">Subject-Wise Units</div>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="2 2" stroke="#000" strokeOpacity={0.08} vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 9, fontWeight: 700, fill: '#666' }} />
                <YAxis tick={{ fontSize: 9, fontWeight: 700, fill: '#666' }} />
                <Tooltip contentStyle={{ background: '#FFFFFF', border: '3px solid #000000', borderRadius: 0, fontSize: 12, boxShadow: '6px 6px 0 rgba(0,0,0,0.15)' }} />
                <Bar dataKey="Present" fill="#16A34A" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Absent" fill="#FF3B30" radius={[0, 0, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        )}
      </div>

      {subjects && subjects.length > 0 && (
        <motion.div variants={itemVariants} custom={2} initial="hidden" animate="visible" className="attendance-chart-card">
          <div className="attendance-chart-title">Subject Details</div>
          <div style={{ overflowX: 'auto' }}>
            <table className="attendance-detail-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th style={{ textAlign: 'center' }}>Type</th>
                  <th style={{ textAlign: 'center' }}>P</th>
                  <th style={{ textAlign: 'center' }}>A</th>
                  <th style={{ textAlign: 'center' }}>T</th>
                  <th style={{ textAlign: 'right' }}>%</th>
                </tr>
              </thead>
              <tbody>
                {subjects.map(s => {
                  const p = s.percentage || 0;
                  const cls = statusClass(p);
                  return (
                    <tr key={s._id}>
                      <td style={{ fontWeight: 900 }}>{s.subject?.name || 'Unknown'}</td>
                      <td style={{ textAlign: 'center' }}>
                        <span style={{ fontSize: 9, fontWeight: 900, padding: '2px 8px', background: '#000', color: '#FFF', letterSpacing: '1px' }}>
                          {s.subject?.subjectType || 'Theory'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center', color: '#16A34A', fontWeight: 900 }}>{s.presentUnits}</td>
                      <td style={{ textAlign: 'center', color: '#FF3B30', fontWeight: 900 }}>{s.absentUnits}</td>
                      <td style={{ textAlign: 'center', fontWeight: 700 }}>{s.totalUnits}</td>
                      <td style={{ textAlign: 'right', fontWeight: 900, color: cls === 'safe' ? '#16A34A' : cls === 'warning' ? '#F59E0B' : '#FF3B30', fontSize: 16 }}>{p.toFixed(1)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

function SimulatorTab({ sim, setSim, simResult, simLoading, simExpanded, runSimulator }) {
  const currentPct = sim.currentTotalUnits > 0 ? (sim.currentPresentUnits / sim.currentTotalUnits) * 100 : 0;
  const pctCls = statusClass(currentPct);

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
      {/* Hero */}
      <div className="attendance-sim-hero">
        <div className={`attendance-sim-hero-pct ${pctCls}`}>
          <CountUp end={currentPct} decimals={1} duration={1.2} />%
        </div>
        <div className="attendance-sim-hero-label">
          Current Attendance
        </div>
      </div>

      {/* Stats */}
      <div className="attendance-sim-grid">
        <div className="attendance-sim-stat">
          <div className="attendance-sim-stat-value" style={{ color: pctCls === 'safe' ? '#16A34A' : pctCls === 'warning' ? '#F59E0B' : '#FF3B30' }}>
            {sim.currentPresentUnits}
          </div>
          <div className="attendance-sim-stat-label">Present</div>
        </div>
        <div className="attendance-sim-stat">
          <div className="attendance-sim-stat-value">
            {sim.targetPercentage}%
          </div>
          <div className="attendance-sim-stat-label">Target</div>
        </div>
        <div className="attendance-sim-stat">
          <div className="attendance-sim-stat-value" style={{ color: currentPct >= sim.targetPercentage ? '#16A34A' : '#FF3B30' }}>
            {currentPct >= sim.targetPercentage ? 'MET' : `${(sim.targetPercentage - currentPct).toFixed(1)}%`}
          </div>
          <div className="attendance-sim-stat-label">{currentPct >= sim.targetPercentage ? 'Goal Met' : 'Below Target'}</div>
        </div>
      </div>

      {/* Form */}
      <div className="attendance-sim-form">
        <div className="attendance-sim-form-title">
          <FiCpu size={14} style={{ marginRight: 8, verticalAlign: 'middle' }} />
          Plan Future Sessions
        </div>
        <div className="attendance-sim-form-hint">
          Theory = 1 unit &middot; Lab 3hr = 3 units &middot; Lab 4hr = 4 units
        </div>

        <div className="attendance-grid-3" style={{ marginBottom: 20 }}>
          <div className="attendance-sim-input-group" style={{ borderColor: '#000' }}>
            <div className="attendance-sim-input-group-title" style={{ color: '#000' }}>📚 Theory (1 unit)</div>
            <div className="attendance-sim-field-row">
              <label className="attendance-sim-field-label">Present</label>
              <input type="number" min={0} value={sim.futureTheoryPresent}
                onChange={e => setSim({ ...sim, futureTheoryPresent: Number(e.target.value) })}
                className="attendance-sim-field" />
            </div>
            <div className="attendance-sim-field-row">
              <label className="attendance-sim-field-label">Absent</label>
              <input type="number" min={0} value={sim.futureTheoryAbsent}
                onChange={e => setSim({ ...sim, futureTheoryAbsent: Number(e.target.value) })}
                className="attendance-sim-field" />
            </div>
          </div>
          <div className="attendance-sim-input-group" style={{ borderColor: '#1A1A1A' }}>
            <div className="attendance-sim-input-group-title" style={{ color: '#1A1A1A' }}>🔬 Lab 3hr (3 units)</div>
            <div className="attendance-sim-field-row">
              <label className="attendance-sim-field-label">Present</label>
              <input type="number" min={0} value={sim.futureLab3Present}
                onChange={e => setSim({ ...sim, futureLab3Present: Number(e.target.value) })}
                className="attendance-sim-field" />
            </div>
            <div className="attendance-sim-field-row">
              <label className="attendance-sim-field-label">Absent</label>
              <input type="number" min={0} value={sim.futureLab3Absent}
                onChange={e => setSim({ ...sim, futureLab3Absent: Number(e.target.value) })}
                className="attendance-sim-field" />
            </div>
          </div>
          <div className="attendance-sim-input-group" style={{ borderColor: '#444' }}>
            <div className="attendance-sim-input-group-title" style={{ color: '#FF3B30' }}>🧪 Lab 4hr (4 units)</div>
            <div className="attendance-sim-field-row">
              <label className="attendance-sim-field-label">Present</label>
              <input type="number" min={0} value={sim.futureLab4Present}
                onChange={e => setSim({ ...sim, futureLab4Present: Number(e.target.value) })}
                className="attendance-sim-field" />
            </div>
            <div className="attendance-sim-field-row">
              <label className="attendance-sim-field-label">Absent</label>
              <input type="number" min={0} value={sim.futureLab4Absent}
                onChange={e => setSim({ ...sim, futureLab4Absent: Number(e.target.value) })}
                className="attendance-sim-field" />
            </div>
          </div>
        </div>

        <motion.button whileTap={{ scale: 0.97 }}
          onClick={runSimulator} disabled={simLoading}
          className="attendance-btn attendance-btn-lg attendance-btn-block"
        >
          {simLoading ? 'Calculating...' : '▶ Run Simulation'}
        </motion.button>
      </div>

      {/* Results */}
      <AnimatePresence>
        {simResult && simExpanded && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            style={{ overflow: 'hidden' }}>
            <div className="attendance-sim-result">
              <div className="attendance-sim-result-header">
                <div className="attendance-sim-result-title">📊 Projection</div>
                <motion.button whileTap={{ scale: 0.95 }}
                  onClick={() => setSimExpanded(false)}
                  className="attendance-btn attendance-btn-sm attendance-btn-outline">
                  Collapse
                </motion.button>
              </div>

              <div className="attendance-sim-result-grid">
                {[
                  { label: 'Projected', value: `${simResult.projectedPercentage}%`, color: statusClass(simResult.projectedPercentage) === 'safe' ? '#16A34A' : statusClass(simResult.projectedPercentage) === 'warning' ? '#F59E0B' : '#FF3B30' },
                  { label: 'Need to Attend', value: simResult.needToAttend.toString(), color: '#FF3B30' },
                  { label: 'Can Skip', value: simResult.canSkip.toString(), color: '#16A34A' },
                  { label: 'Status', value: simResult.safeZone ? 'Safe' : simResult.dangerZone ? 'Danger' : 'Moderate', color: simResult.safeZone ? '#16A34A' : simResult.dangerZone ? '#FF3B30' : '#F59E0B' },
                ].map(r => (
                  <div key={r.label} className="attendance-sim-result-item">
                    <div className="attendance-sim-result-item-label">{r.label}</div>
                    <div className="attendance-sim-result-item-value" style={{ color: r.color }}>{r.value}</div>
                  </div>
                ))}
              </div>

              {simResult.breakdown && simResult.breakdown.length > 0 && (
                <div style={{ height: 140 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={simResult.breakdown.filter((_, i) => i % Math.max(1, Math.floor(simResult.breakdown.length / 20)) === 0)}>
                      <CartesianGrid strokeDasharray="2 2" stroke="#000" strokeOpacity={0.08} />
                      <XAxis dataKey="attend" tick={{ fontSize: 9, fontWeight: 700, fill: '#666' }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 9, fontWeight: 700, fill: '#666' }} />
                      <Tooltip contentStyle={{ background: '#FFFFFF', border: '3px solid #000000', borderRadius: 0 }} />
                      <Bar dataKey="projected" fill="#000000" radius={[0, 0, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
