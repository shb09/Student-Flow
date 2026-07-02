import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CountUp from 'react-countup';
import toast from 'react-hot-toast';
import { FiCalendar, FiBarChart2, FiCpu, FiClock, FiTarget, FiTrendingUp, FiAward, FiChevronDown, FiChevronUp, FiRefreshCw } from 'react-icons/fi';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import API from '../../services/api';
import GlassInput from '../../components/ui/GlassInput';

function statusColor(pct) {
  if (pct >= 75) return 'var(--success)';
  if (pct >= 65) return 'var(--warning)';
  return 'var(--danger)';
}

function getStatusLabel(pct) {
  if (pct >= 75) return { label: 'Safe', color: 'var(--success)' };
  if (pct >= 65) return { label: 'Moderate', color: 'var(--warning)' };
  return { label: 'Risk', color: 'var(--danger)' };
}

const TABS = [
  { key: 'overview', label: 'Overview', icon: <FiCalendar size={13} /> },
  { key: 'analytics', label: 'Analytics', icon: <FiBarChart2 size={13} /> },
  { key: 'simulator', label: 'Simulator', icon: <FiCpu size={13} /> },
  { key: 'schedule', label: 'Schedule', icon: <FiClock size={13} /> },
];

const CHART_COLORS = ['var(--primary)', 'var(--warning)', 'var(--success)', 'var(--danger)', 'var(--accent)', '#f59e0b'];

function EmptyState({ message, sub }) {
  return (
    <div style={{ textAlign: 'center', padding: '40px 20px' }}>
      <div style={{ fontSize: 32, marginBottom: 8 }}>📋</div>
      <p style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{message}</p>
      {sub && <p style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 4 }}>{sub}</p>}
    </div>
  );
}

export default function AcademicsPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [sessions, setSessions] = useState([]);
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [simResult, setSimResult] = useState(null);
  const [simLoading, setSimLoading] = useState(false);
  const [simExpanded, setSimExpanded] = useState(false);
  const [sim, setSim] = useState({
    currentPresentUnits: 0, currentTotalUnits: 0, targetPercentage: 75,
    futureTheoryPresent: 0, futureTheoryAbsent: 0,
    futureLab3Present: 0, futureLab3Absent: 0,
    futureLab4Present: 0, futureLab4Absent: 0,
  });

  const fetchData = useCallback(async (silent) => {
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
  }, []);

  const refreshData = useCallback(() => fetchData(true), [fetchData]);
  useEffect(() => { fetchData(false); }, [fetchData]);

  const handleMark = async (sessionId, status) => {
    try {
      const res = await API.post('/attendance/mark', { sessionId, status });
      toast.success(res.data?.message || `Marked as ${status}`);
      refreshData();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to mark attendance');
    }
  };

  const handleSimulate = async () => {
    setSimLoading(true);
    try {
      const res = await API.post('/attendance/simulate', sim);
      setSimResult(res.data.data);
    } catch {
      toast.error('Simulation failed');
    } finally {
      setSimLoading(false);
    }
  };

  if (loading) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="page-header"><h1 style={{ fontSize: 'var(--heading)', fontWeight: 700 }}>📚 Academics</h1></div>
        <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
          {[1, 2, 3, 4].map(i => <div key={i} className="skeleton" style={{ height: 60, flex: 1, borderRadius: 'var(--radius-md)' }} />)}
        </div>
        <div className="skeleton" style={{ height: 200, borderRadius: 'var(--radius-lg)' }} />
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="page-header">
        <h1 style={{ fontSize: 'var(--heading)', fontWeight: 700, letterSpacing: '-0.02em' }}>📚 Academics</h1>
        <p className="text-muted" style={{ fontSize: 13 }}>Attendance, analytics, and schedule</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20, borderBottom: '1px solid var(--border)', paddingBottom: 4 }}>
        {TABS.map(tab => (
          <motion.button key={tab.key} whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: '8px 16px', borderRadius: 'var(--radius-md) var(--radius-md) 0 0',
              background: activeTab === tab.key ? 'var(--bg-tertiary)' : 'transparent',
              border: 'none', color: activeTab === tab.key ? 'var(--text)' : 'var(--text-tertiary)',
              cursor: 'pointer', fontSize: 12.5, fontWeight: activeTab === tab.key ? 600 : 400,
              display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'var(--font)',
              transition: 'all 0.2s',
            }}>
            {tab.icon} {tab.label}
          </motion.button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>

          {/* ─── OVERVIEW TAB ─── */}
          {activeTab === 'overview' && (
            <div>
              {/* Quick Stats */}
              {stats?.overall && (
                <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', marginBottom: 16 }}>
                  {[
                    { label: 'Overall', value: `${stats.overall.percentage}%`, color: statusColor(stats.overall.percentage) },
                    { label: 'Present Units', value: stats.overall.totalPresentUnits, color: 'var(--success)' },
                    { label: 'Total Units', value: stats.overall.totalUnits, color: 'var(--primary)' },
                    { label: 'Subjects', value: stats.overall.totalSubjects, color: 'var(--accent)' },
                    { label: 'Status', value: getStatusLabel(stats.overall.percentage).label, color: getStatusLabel(stats.overall.percentage).color },
                  ].map((s, i) => (
                    <motion.div key={s.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                      className="card" style={{ textAlign: 'center', padding: '12px 8px' }}>
                      <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginBottom: 2 }}>{s.label}</div>
                      <div style={{ fontSize: 20, fontWeight: 700, color: s.color }}>{typeof s.value === 'number' ? <CountUp end={s.value} duration={1} /> : s.value}</div>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Per-subject breakdown */}
              {stats?.subjects?.length > 0 ? (
                <div className="card" style={{ padding: '14px 18px', marginBottom: 16 }}>
                  <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Subject Breakdown</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {stats.subjects.map((s, i) => (
                      <motion.div key={s._id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                        style={{ padding: '10px 12px', borderRadius: 'var(--radius-md)', background: 'var(--bg-tertiary)', border: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                          <div><span style={{ fontSize: 12.5, fontWeight: 500 }}>{s.subject.name}</span>
                            <span style={{ fontSize: 10, color: 'var(--text-tertiary)', marginLeft: 6, textTransform: 'capitalize' }}>({s.subject.subjectType})</span>
                          </div>
                          <span style={{ fontSize: 13, fontWeight: 700, color: statusColor(s.percentage) }}>{s.percentage}%</span>
                        </div>
                        <div style={{ height: 4, background: 'var(--bg-secondary)', borderRadius: 2, overflow: 'hidden' }}>
                          <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(s.percentage, 100)}%` }}
                            transition={{ duration: 0.8, ease: 'easeOut' }}
                            style={{ height: '100%', borderRadius: 2, background: statusColor(s.percentage) }} />
                        </div>
                        <div style={{ display: 'flex', gap: 12, marginTop: 4, fontSize: 10, color: 'var(--text-tertiary)' }}>
                          <span>{s.presentUnits} present</span>
                          <span>{s.absentUnits} absent</span>
                          <span>{s.totalUnits} total</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              ) : (
                <EmptyState message="No attendance data yet" sub="Conduct your first class to see stats here" />
              )}

              {/* Today's Sessions */}
              <div className="card" style={{ padding: '14px 18px' }}>
                <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Today's Sessions</h3>
                {sessions.length === 0 ? (
                  <EmptyState message="No sessions today" sub="Check back when your admin conducts a class" />
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {sessions.map((s, i) => (
                      <motion.div key={s._id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                        style={{ padding: '12px 14px', borderRadius: 'var(--radius-md)', background: 'var(--bg-tertiary)', border: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 13, fontWeight: 500 }}>{s.subject?.name || 'Subject'}</div>
                            <div style={{ fontSize: 10.5, color: 'var(--text-tertiary)', marginTop: 2 }}>
                              {s.faculty && `${s.faculty} · `}{s.startTime}–{s.endTime} · {s.duration} · Weight: {s.weight}
                            </div>
                          </div>
                          <div style={{ display: 'flex', gap: 6 }}>
                            {(['present', 'absent']).map(status => (
                              <motion.button key={status} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                                onClick={() => handleMark(s._id, status)}
                                className={`btn btn-xs ${s.myAttendance === status ? 'btn-primary' : 'btn-ghost'}`}
                                style={{ minWidth: 60 }}>
                                {status === 'present' ? '✓ Present' : '✗ Absent'}
                              </motion.button>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ─── ANALYTICS TAB ─── */}
          {activeTab === 'analytics' && (
            <div>
              {stats?.subjects?.length > 0 ? (
                <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
                  {/* Pie Chart */}
                  <div className="card" style={{ padding: '14px 18px' }}>
                    <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Subject Distribution</h3>
                    {stats.subjects.length > 0 ? (
                      <ResponsiveContainer width="100%" height={240}>
                        <PieChart>
                          <Pie data={stats.subjects.map(s => ({ name: s.subject?.name || 'Unknown', value: s.totalUnits, pct: s.percentage }))}
                            cx="50%" cy="50%" innerRadius={50} outerRadius={90} paddingAngle={2} dataKey="value">
                            {stats.subjects.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                          </Pie>
                          <Tooltip formatter={(val, name, props) => [`${val} units (${props.payload.pct}%)`, name]} />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : <EmptyState message="No data" />}
                  </div>

                  {/* Bar Chart */}
                  <div className="card" style={{ padding: '14px 18px' }}>
                    <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Attendance by Subject</h3>
                    <ResponsiveContainer width="100%" height={240}>
                      <BarChart data={stats.subjects.map(s => ({ name: s.subject?.name || 'Unknown', present: s.presentUnits, absent: s.absentUnits }))}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                        <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--text-tertiary)' }} />
                        <YAxis tick={{ fontSize: 10, fill: 'var(--text-tertiary)' }} />
                        <Tooltip />
                        <Bar dataKey="present" name="Present" fill="var(--success)" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="absent" name="Absent" fill="var(--danger)" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Lab vs Theory */}
                  {stats.labVsTheory && (
                    <div className="card" style={{ padding: '14px 18px' }}>
                      <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Lab vs Theory</h3>
                      <div style={{ display: 'flex', gap: 12 }}>
                        {['theory', 'laboratory'].map(type => {
                          const d = stats.labVsTheory[type];
                          return (
                            <div key={type} style={{ flex: 1, padding: '12px', borderRadius: 'var(--radius-md)', background: 'var(--bg-tertiary)', border: '1px solid var(--border)', textAlign: 'center' }}>
                              <div style={{ fontSize: 11, color: 'var(--text-tertiary)', textTransform: 'capitalize', marginBottom: 4 }}>{type}</div>
                              <div style={{ fontSize: 22, fontWeight: 700, color: statusColor(d?.percentage || 0) }}>{d?.percentage || 0}%</div>
                              <div style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>{d?.presentUnits || 0}/{d?.totalUnits || 0} units</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="card" style={{ padding: '14px 18px' }}>
                  <EmptyState message="No analytics data yet" sub="Mark attendance to see visualizations" />
                </div>
              )}
            </div>
          )}

          {/* ─── SIMULATOR TAB ─── */}
          {activeTab === 'simulator' && (
            <div>
              <div className="card" style={{ padding: '18px 20px' }}>
                <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Attendance Simulator</h3>
                <p style={{ fontSize: 11, color: 'var(--text-tertiary)', marginBottom: 16 }}>Plan your attendance to stay above 75%</p>

                {/* Current stats */}
                <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', marginBottom: 16, padding: '12px 14px', borderRadius: 'var(--radius-md)', background: 'var(--bg-tertiary)' }}>
                  <div style={{ textAlign: 'center' }}><div style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>Current %</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: statusColor(sim.currentTotalUnits > 0 ? (sim.currentPresentUnits / sim.currentTotalUnits) * 100 : 0) }}>
                      {sim.currentTotalUnits > 0 ? ((sim.currentPresentUnits / sim.currentTotalUnits) * 100).toFixed(1) : 0}%
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}><div style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>Present</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--success)' }}>{sim.currentPresentUnits}</div>
                  </div>
                  <div style={{ textAlign: 'center' }}><div style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>Total</div>
                    <div style={{ fontSize: 18, fontWeight: 700 }}>{sim.currentTotalUnits}</div>
                  </div>
                  <div style={{ textAlign: 'center' }}><div style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>Target</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--primary)' }}>{sim.targetPercentage}%</div>
                  </div>
                </div>

                {/* Future classes */}
                <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', marginBottom: 16 }}>
                  {[
                    { label: 'Theory (55 min)', keyP: 'futureTheoryPresent', keyA: 'futureTheoryAbsent', weight: 1 },
                    { label: 'Lab (3 hr)', keyP: 'futureLab3Present', keyA: 'futureLab3Absent', weight: 3 },
                    { label: 'Lab (4 hr)', keyP: 'futureLab4Present', keyA: 'futureLab4Absent', weight: 4 },
                  ].map(f => (
                    <div key={f.label} style={{ padding: 14, borderRadius: 20, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginBottom: 10, fontWeight: 500 }}>{f.label} (w={f.weight})</div>
                      <div style={{ display: 'flex', gap: 10 }}>
                        <GlassInput type="number" min={0} max={50} placeholder="Present" value={sim[f.keyP]}
                          onChange={e => setSim(s => ({ ...s, [f.keyP]: parseInt(e.target.value) || 0 }))} />
                        <GlassInput type="number" min={0} max={50} placeholder="Absent" value={sim[f.keyA]}
                          onChange={e => setSim(s => ({ ...s, [f.keyA]: parseInt(e.target.value) || 0 }))} />
                      </div>
                    </div>
                  ))}
                </div>

                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={handleSimulate} disabled={simLoading}
                  className="btn btn-primary" style={{ width: '100%' }}>
                  {simLoading ? 'Calculating...' : 'Simulate'}
                </motion.button>

                {/* Results */}
                {simResult && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    style={{ marginTop: 16, padding: '14px 18px', borderRadius: 'var(--radius-md)', background: 'var(--bg-tertiary)', border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginBottom: 8 }}>Simulation Results</div>
                    <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', marginBottom: 10 }}>
                      <div style={{ textAlign: 'center' }}><div style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>Projected</div>
                        <div style={{ fontSize: 22, fontWeight: 700, color: statusColor(simResult.projectedPercentage) }}>{simResult.projectedPercentage}%</div>
                      </div>
                      <div style={{ textAlign: 'center' }}><div style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>Need to Attend</div>
                        <div style={{ fontSize: 18, fontWeight: 700, color: simResult.needToAttend > 0 ? 'var(--warning)' : 'var(--success)' }}>{simResult.needToAttend}</div>
                      </div>
                      <div style={{ textAlign: 'center' }}><div style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>Can Skip</div>
                        <div style={{ fontSize: 18, fontWeight: 700 }}>{simResult.canSkip}</div>
                      </div>
                      <div style={{ textAlign: 'center' }}><div style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>Status</div>
                        <div style={{ fontSize: 14, fontWeight: 600, color: simResult.safeZone ? 'var(--success)' : simResult.dangerZone ? 'var(--danger)' : 'var(--warning)' }}>
                          {simResult.safeZone ? 'Safe' : simResult.dangerZone ? 'Danger' : 'Moderate'}
                        </div>
                      </div>
                    </div>
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                      className="btn btn-ghost btn-xs" onClick={() => setSimExpanded(!simExpanded)} style={{ width: '100%' }}>
                      {simExpanded ? <FiChevronUp size={12} /> : <FiChevronDown size={12} />} Breakdown
                    </motion.button>
                    {simExpanded && simResult.breakdown && (
                      <div style={{ marginTop: 8, maxHeight: 120, overflowY: 'auto', fontSize: 10, color: 'var(--text-secondary)' }}>
                        {simResult.breakdown.map((b, i) => (
                          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0', borderBottom: '1px solid var(--border)' }}>
                            <span>Attend {b.attend} of {simResult.breakdown.length - 1}</span>
                            <span style={{ fontWeight: 600 }}>{b.projected}%</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </div>
            </div>
          )}

          {/* ─── SCHEDULE TAB ─── */}
          {activeTab === 'schedule' && (
            <div className="card" style={{ padding: '18px 20px', textAlign: 'center' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>📅</div>
              <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>Timetable Builder</h3>
              <p style={{ fontSize: 12, color: 'var(--text-tertiary)', maxWidth: 400, margin: '0 auto' }}>
                Timetable Builder is currently under redesign and will return in a future update.
              </p>
            </div>
          )}

        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
