import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CountUp from 'react-countup';
import toast from 'react-hot-toast';
import {
  FiTrash2, FiUsers, FiShield, FiCheckSquare, FiCalendar, FiTrendingUp,
  FiBookOpen, FiClock, FiUserCheck, FiPlus, FiEdit2, FiX, FiChevronUp,
  FiChevronDown, FiDownload, FiBarChart2, FiTarget, FiAward,
} from 'react-icons/fi';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import GlassInput from '../../components/ui/GlassInput';
import API from '../../services/api';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.04 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

const statCards = [
  { key: 'totalUsers', label: 'Total Users', icon: <FiUsers />, color: 'primary' },
  { key: 'studentCount', label: 'Students', icon: <FiUserCheck />, color: 'highlight' },
  { key: 'adminCount', label: 'Admins', icon: <FiShield />, color: 'support' },
  { key: 'totalTasks', label: 'Total Tasks', icon: <FiCheckSquare />, color: 'success' },
  { key: 'pendingTasks', label: 'Pending Tasks', icon: <FiClock />, color: 'warning' },
  { key: 'completedTasks', label: 'Completed Tasks', icon: <FiTrendingUp />, color: 'info' },
  { key: 'totalSubjects', label: 'Subjects', icon: <FiBookOpen />, color: 'primary' },
  { key: 'totalClassesConducted', label: 'Classes Conducted', icon: <FiCalendar />, color: 'highlight' },
  { key: 'platformAverageAttendance', label: 'Avg Attendance', suffix: '%', icon: <FiBarChart2 />, color: 'support' },
  { key: 'totalAttendance', label: 'Attendance Records', icon: <FiTarget />, color: 'info' },
  { key: 'recentSignups', label: 'Joined This Week', icon: <FiTrendingUp />, color: 'support' },
];

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [attendanceData, setAttendanceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [conductModal, setConductModal] = useState(null); // null | { subject }
  const [conductForm, setConductForm] = useState({
    date: new Date().toISOString().split('T')[0],
    startTime: '',
    endTime: '',
    duration: '',
    faculty: '',
    room: '',
    building: '',
    notes: '',
  });
  const [newName, setNewName] = useState('');
  const [newFaculty, setNewFaculty] = useState('');
  const [newFacultyShort, setNewFacultyShort] = useState('');
  const [newCredits, setNewCredits] = useState(0);
  const [newHoursPerWeek, setNewHoursPerWeek] = useState(0);
  const [newRoom, setNewRoom] = useState('');
  const [newBuilding, setNewBuilding] = useState('');
  const [newSubjectType, setNewSubjectType] = useState('Theory');
  const [newLabWeight, setNewLabWeight] = useState(1);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editingMetaId, setEditingMetaId] = useState(null);
  const [editMeta, setEditMeta] = useState({});
  const [activeSection, setActiveSection] = useState('overview');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersRes, statsRes, subjectsRes, adminAttRes] = await Promise.all([
        API.get('/admin/users'),
        API.get('/admin/stats'),
        API.get('/subjects'),
        API.get('/admin/attendance'),
      ]);
      setUsers(usersRes.data.data);
      setStats(statsRes.data.data);
      setSubjects(subjectsRes.data.data || []);
      setAttendanceData(adminAttRes.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`Delete user "${name}" and all their data?`)) return;
    try {
      await API.delete(`/admin/users/${id}`);
      toast.success(`User "${name}" deleted`);
      fetchData();
    } catch {
      toast.error('Failed to delete user');
    }
  };

  const handleCreateSubject = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      await API.post('/subjects', {
        name: newName.trim(),
        faculty: newFaculty.trim(),
        facultyShort: newFacultyShort.trim(),
        credits: Number(newCredits) || 0,
        hoursPerWeek: Number(newHoursPerWeek) || 0,
        room: newRoom.trim(),
        building: newBuilding.trim(),
        subjectType: newSubjectType || 'Theory',
        labWeight: newSubjectType === 'Laboratory' ? (Number(newLabWeight) || 1) : 1,
      });
      toast.success('Subject created');
      setNewName('');
      setNewFaculty('');
      setNewFacultyShort('');
      setNewCredits(0);
      setNewHoursPerWeek(0);
      setNewRoom('');
      setNewBuilding('');
      setNewSubjectType('');
      setNewLabWeight(1);
      setShowAdd(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create subject');
    }
  };

  const handleRenameSubject = async (id) => {
    if (!editName.trim()) return;
    try {
      await API.put(`/subjects/${id}`, { name: editName.trim() });
      toast.success('Subject renamed');
      setEditingId(null);
      setEditName('');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to rename');
    }
  };

  const handleUpdateMetadata = async (id) => {
    try {
      const payload = { ...editMeta };
      if (payload.name !== undefined && !payload.name.trim()) {
        toast.error('Name cannot be empty');
        return;
      }
      await API.patch(`/subjects/${id}`, payload);
      toast.success('Subject metadata updated');
      setEditingMetaId(null);
      setEditMeta({});
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update metadata');
    }
  };

  const handleDeleteSubject = async (id, name) => {
    if (!window.confirm(`Delete "${name}" and all attendance records?`)) return;
    try {
      const res = await API.delete(`/subjects/${id}`);
      toast.success(res.data?.message || 'Subject deleted');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete subject');
    }
  };

  const openConductModal = (subject) => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const suggestedStart = `${hh}:${mm}`;
    const suggestedEnd = subject.subjectType === 'Laboratory'
      ? `${String(now.getHours() + 3).padStart(2, '0')}:${mm}`
      : `${String(now.getHours() + 1).padStart(2, '0')}:${mm}`;
    setConductForm({
      date: now.toISOString().split('T')[0],
      startTime: suggestedStart,
      endTime: suggestedEnd,
      duration: subject.subjectType === 'Laboratory' ? '3 Hours' : '55 Minutes',
      faculty: subject.faculty || '',
      room: subject.room || '',
      building: subject.building || '',
      notes: '',
    });
    setConductModal(subject);
  };

  const handleConductClass = async () => {
    if (!conductModal) return;
    try {
      const res = await API.post('/attendance/conduct', {
        subjectId: conductModal._id,
        date: conductForm.date,
        startTime: conductForm.startTime,
        endTime: conductForm.endTime,
        duration: conductForm.duration,
        faculty: conductForm.faculty,
        room: conductForm.room,
        building: conductForm.building,
        notes: conductForm.notes,
      });
      toast.success(res.data?.message || 'Class conducted');
      setConductModal(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to conduct class');
    }
  };

  const updateDurationFromTimes = (start, end) => {
    if (!start || !end) return;
    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);
    const mins = (eh * 60 + em) - (sh * 60 + sm);
    if (mins <= 0) return;
    let dur = '';
    if (mins <= 70) dur = '55 Minutes';
    else if (mins <= 190) dur = '3 Hours';
    else dur = '4 Hours';
    setConductForm(f => ({ ...f, startTime: start, endTime: end, duration: dur }));
  };

  const handleUndoClass = async (id) => {
    try {
      await API.post('/attendance/undo', { subjectId: id });
      toast.success('Last class undone');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'No classes to undo');
    }
  };

  const tabs = [
    { key: 'overview', label: '📊 Overview' },
    { key: 'attendance', label: '📈 Attendance' },
    { key: 'subjects', label: '📚 Subjects & Classes' },
    { key: 'users', label: '👥 Users' },
  ];

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible">
      {/* Header */}
      <motion.div className="page-header" variants={itemVariants}>
        <div>
          <h1 style={{ fontSize: 'var(--heading)', fontWeight: 700, letterSpacing: '-0.02em' }}>⚙️ Admin Panel</h1>
          <p className="text-muted" style={{ fontSize: 13, marginTop: 2 }}>Manage your platform</p>
        </div>
      </motion.div>

      {/* Tab Navigation */}
      <motion.div variants={itemVariants} style={{ display: 'flex', gap: 4, marginBottom: 20, borderBottom: '1px solid var(--border)', paddingBottom: 0 }}>
        {tabs.map((tab) => (
          <motion.button
            key={tab.key}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setActiveSection(tab.key)}
            style={{
              padding: '10px 18px', fontSize: 13, fontWeight: activeSection === tab.key ? 600 : 450,
              color: activeSection === tab.key ? 'var(--primary)' : 'var(--text-tertiary)',
              background: 'transparent', border: 'none', borderBottom: '2px solid',
              borderColor: activeSection === tab.key ? 'var(--primary)' : 'transparent',
              cursor: 'pointer', fontFamily: 'var(--font)', transition: 'all 0.2s ease',
            }}
          >
            {tab.label}
          </motion.button>
        ))}
      </motion.div>

      {/* Overview Tab */}
      {activeSection === 'overview' && (
        <>
          <motion.div className="stats-grid" variants={itemVariants}
            style={{ marginBottom: 20, gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}>
            {statCards.map((card, i) => (
              <motion.div key={card.key} className="stat-card"
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.1 + i * 0.04, type: 'spring', stiffness: 180, damping: 18 }}
                whileHover={{ y: -2, boxShadow: 'var(--shadow-md)' }}>
                <div className={`stat-icon ${card.color}`}>{card.icon}</div>
                <div className="stat-info">
                  <h3>{stats ? <CountUp end={stats[card.key] || 0} duration={1.2} separator="," /> : '\u2014'}</h3>
                  <p>{card.label}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Attendance Overview for Admin */}
          {subjects.length > 0 && (
            <motion.div className="card" variants={itemVariants} style={{ overflow: 'hidden' }}>
              <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                <FiTarget size={14} /> Subject Classes Conducted
              </h3>
              <div style={{ overflowX: 'auto' }}>
                <table className="modern-table" style={{ minWidth: 500 }}>
                  <thead>
                    <tr>
                      <th>Subject</th>
                      <th>Classes Conducted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subjects.map((s, i) => (
                      <motion.tr key={s._id}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.03 }}
                      >
                        <td style={{ fontWeight: 500 }}>{s.name}</td>
                        <td><strong>{s.totalClasses || 0}</strong></td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </>
      )}

      {/* Attendance Tab */}
      {activeSection === 'attendance' && attendanceData && (
        <motion.div variants={itemVariants}>
          {/* Per-Subject Summary */}
          <motion.div className="card" variants={itemVariants} style={{ marginBottom: 16, overflow: 'hidden' }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
              <FiTarget size={14} /> Per-Subject Overview
            </h3>
            <div style={{ overflowX: 'auto' }}>
              <table className="modern-table" style={{ minWidth: 500 }}>
                <thead>
                  <tr>
                    <th>Subject</th>
                      <th>Classes</th>
                      <th>Students</th>
                      <th>Weighted Present</th>
                      <th>Class Avg</th>
                  </tr>
                </thead>
                <tbody>
                  {attendanceData.subjects.length === 0 ? (
                    <tr><td colSpan={5} style={{ textAlign: 'center', padding: 32, color: 'var(--text-tertiary)' }}>No subjects yet</td></tr>
                  ) : (
                    attendanceData.subjects.map((s, i) => (
                      <motion.tr key={s._id}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.03 }}
                      >
                        <td style={{ fontWeight: 500 }}>{s.name}</td>
                        <td>{s.totalClasses || 0}</td>
                        <td>{s.studentCount || 0}</td>
                        <td>{s.weightedPresent || 0}</td>
                        <td>
                          <span style={{
                            color: s.averagePercentage >= 75 ? 'var(--success)' : s.averagePercentage >= 65 ? 'var(--warning)' : 'var(--danger)',
                            fontWeight: 600
                          }}>
                            {s.averagePercentage || 0}%
                          </span>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* Class Average Bar Chart */}
          {attendanceData.subjects.length > 0 && (
            <motion.div className="card" variants={itemVariants} style={{ marginBottom: 16 }}>
              <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                <FiBarChart2 size={14} /> Class Averages by Subject
              </h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart
                  data={attendanceData.subjects.map((s) => ({
                    name: s.name.length > 10 ? s.name.slice(0, 10) + '\u2026' : s.name,
                    avg: Number(s.averagePercentage),
                  }))}
                  margin={{ top: 0, right: 0, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-tertiary)', fontSize: 10 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-tertiary)', fontSize: 10 }} domain={[0, 100]} />
                  <Tooltip contentStyle={{ background: 'var(--surface-solid)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }} />
                  <Bar dataKey="avg" name="Class Avg %" fill="var(--primary)" radius={[4, 4, 0, 0]} maxBarSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>
          )}

          {/* Per-Student Breakdown */}
          <motion.div className="card" variants={itemVariants} style={{ overflow: 'hidden' }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                <FiUsers size={14} /> Student Attendance Breakdown
              </h3>
              <span className="badge badge-pending">{attendanceData.students.length} student{attendanceData.students.length !== 1 ? 's' : ''}</span>
            </div>
            {attendanceData.students.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 32, color: 'var(--text-tertiary)' }}>
                No students with attendance records yet.
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="modern-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Present Units</th>
                      <th>Total Units</th>
                      <th>Percentage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceData.students.map((st, i) => (
                      <motion.tr key={st._id}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.02 }}
                      >
                        <td style={{ fontWeight: 500 }}>{st.name}</td>
                        <td className="text-sm text-muted">{st.email}</td>
                        <td>{st.weightedPresent}</td>
                        <td>{st.weightedTotal}</td>
                        <td>
                          <span style={{
                            color: st.percentage >= 75 ? 'var(--success)' : st.percentage >= 65 ? 'var(--warning)' : 'var(--danger)',
                            fontWeight: 600
                          }}>
                            {st.percentage}%
                          </span>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}

      {/* Subjects & Classes Tab */}
      {activeSection === 'subjects' && (
        <motion.div variants={itemVariants}>
          <div className="flex-between" style={{ marginBottom: 16 }}>
            <p className="text-muted text-sm">{subjects.length} subject{subjects.length !== 1 ? 's' : ''}</p>
            <motion.button
              className="btn btn-primary btn-sm"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setShowAdd(true)}
            >
              <FiPlus size={13} /> Add Subject
            </motion.button>
          </div>

          {/* Add Subject Modal */}
          <AnimatePresence>
            {showAdd && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="card"
                style={{ marginBottom: 16, padding: 16 }}
              >
                <form onSubmit={handleCreateSubject}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 10 }}>
                    <GlassInput type="text" label="Subject Name" value={newName} onChange={(e) => setNewName(e.target.value)} autoFocus />
                    <GlassInput type="text" label="Faculty" value={newFaculty} onChange={(e) => setNewFaculty(e.target.value)} />
                    <GlassInput type="text" label="Faculty (Short)" value={newFacultyShort} onChange={(e) => setNewFacultyShort(e.target.value)} />
                    <GlassInput type="number" label="Credits" min={0} value={newCredits} onChange={(e) => setNewCredits(e.target.value)} />
                    <GlassInput type="number" label="Hours/Week" min={0} value={newHoursPerWeek} onChange={(e) => setNewHoursPerWeek(e.target.value)} />
                    <GlassInput type="text" label="Room" value={newRoom} onChange={(e) => setNewRoom(e.target.value)} />
                    <GlassInput type="text" label="Building" value={newBuilding} onChange={(e) => setNewBuilding(e.target.value)} />
                    <GlassInput select label="Type" options={[{value:'Theory',label:'Theory'},{value:'Laboratory',label:'Laboratory'},{value:'Project',label:'Project'},{value:'Workshop',label:'Workshop'},{value:'Seminar',label:'Seminar'}]} value={newSubjectType} onChange={(e) => setNewSubjectType(e.target.value)} />
                    {newSubjectType === 'Laboratory' && (
                      <GlassInput type="number" label="Lab Weight" min={1} value={newLabWeight} onChange={(e) => setNewLabWeight(e.target.value)} />
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                    <motion.button type="submit" className="btn btn-primary" whileTap={{ scale: 0.95 }}>
                      Create Subject
                    </motion.button>
                    <motion.button type="button" className="btn btn-ghost" whileTap={{ scale: 0.95 }} onClick={() => { setShowAdd(false); setNewName(''); setNewFaculty(''); setNewFacultyShort(''); setNewCredits(0); setNewHoursPerWeek(0); setNewRoom(''); setNewBuilding(''); setNewSubjectType(''); setNewLabWeight(1); }}>
                      Cancel
                    </motion.button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          {subjects.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 48 }}>
              <span style={{ fontSize: 40 }}>📚</span>
              <h3 style={{ marginTop: 12 }}>No subjects yet</h3>
              <p className="text-muted text-sm">Create your first subject to start tracking attendance.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {subjects.map((s, i) => {
                const isEditing = editingId === s._id;
                return (
                  <motion.div
                    key={s._id}
                    className="card"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    whileHover={{ y: -1, boxShadow: 'var(--shadow-md)' }}
                    style={{ padding: '12px 18px' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                      <div style={{ flex: 1, minWidth: 200 }}>
                        {isEditing ? (
                          <span style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
                            <GlassInput type="text" value={editName} onChange={(e) => setEditName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') handleRenameSubject(s._id); if (e.key === 'Escape') { setEditingId(null); setEditName(''); } }} autoFocus style={{ width: 180 }} />
                            <motion.button className="btn btn-primary btn-xs" whileTap={{ scale: 0.9 }} onClick={() => handleRenameSubject(s._id)}>Save</motion.button>
                            <motion.button className="btn btn-ghost btn-xs" whileTap={{ scale: 0.9 }} onClick={() => { setEditingId(null); setEditName(''); }}>Cancel</motion.button>
                          </span>
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontSize: 14, fontWeight: 600 }}>📘 {s.name}</span>
                            {s.subjectType && (
                              <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 20, background: s.subjectType === 'Laboratory' ? 'var(--warning-bg)' : s.subjectType === 'Project' ? 'var(--primary-bg)' : 'var(--bg-tertiary)', color: s.subjectType === 'Laboratory' ? 'var(--warning)' : s.subjectType === 'Project' ? 'var(--primary)' : 'var(--text-secondary)', border: '1px solid currentColor', opacity: 0.7 }}>
                                {s.subjectType}
                              </span>
                            )}
                          </div>
                        )}
                        {s.faculty && (
                          <div style={{ fontSize: 11.5, color: 'var(--text-tertiary)', marginTop: 2, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <FiUsers size={11} /> {s.faculty}{s.facultyShort ? ` (${s.facultyShort})` : ''}{s.credits ? ` · ${s.credits} cr` : ''}{s.hoursPerWeek ? ` · ${s.hoursPerWeek}h/w` : ''}
                          </div>
                        )}
                        {s.stats && (
                          <span style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 2, display: 'block' }}>
                            {s.stats.totalStudents || 0} student{(s.stats.totalStudents || 0) !== 1 ? 's' : ''} · avg {s.stats.averagePercentage || 0}%
                          </span>
                        )}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary)', flexShrink: 0, marginTop: 4 }}>
                        <FiCalendar size={12} />
                        <span style={{ fontWeight: 600 }}>{s.totalClasses || 0}</span>
                        <span style={{ fontSize: 11 }}>classes</span>
                      </div>

                      <div style={{ display: 'flex', gap: 4, flexShrink: 0, marginTop: 2 }}>
                        <motion.button className="btn btn-primary btn-xs" whileTap={{ scale: 0.92 }} onClick={() => openConductModal(s)} title="Conduct a class" aria-label={`Conduct class for ${s.name}`}>
                          + Conduct
                        </motion.button>
                        <motion.button className="btn btn-ghost btn-xs" whileTap={{ scale: 0.92 }} onClick={() => { if (!window.confirm(`Undo last class for "${s.name}"?`)) return; handleUndoClass(s._id); }} title={s.totalClasses > 0 ? 'Undo last class' : 'No classes to undo'} style={{ color: s.totalClasses > 0 ? 'var(--warning)' : 'var(--text-tertiary)', opacity: s.totalClasses > 0 ? 1 : 0.4, cursor: s.totalClasses > 0 ? 'pointer' : 'not-allowed' }} disabled={s.totalClasses <= 0}>
                          − Undo
                        </motion.button>
                        <motion.button className="btn btn-ghost btn-xs" whileTap={{ scale: 0.92 }} onClick={() => { setEditingId(s._id); setEditName(s.name); }} title="Rename" aria-label={`Rename ${s.name}`}>
                          <FiEdit2 size={12} />
                        </motion.button>
                        <motion.button className="btn btn-ghost btn-xs" whileTap={{ scale: 0.92 }} onClick={() => {             setEditingMetaId(editingMetaId === s._id ? null : s._id); setEditMeta({ faculty: s.faculty || '', facultyShort: s.facultyShort || '', credits: s.credits || 0, hoursPerWeek: s.hoursPerWeek || 0, subjectType: s.subjectType || 'Theory', room: s.room || '', building: s.building || '' }); }} title={editingMetaId === s._id ? 'Close' : 'Edit metadata'} style={{ color: editingMetaId === s._id ? 'var(--primary)' : 'var(--text-tertiary)' }}>
                          <FiBookOpen size={12} />
                        </motion.button>
                        <motion.button className="btn btn-ghost btn-xs" whileTap={{ scale: 0.92 }} onClick={() => handleDeleteSubject(s._id, s.name)} title="Delete" aria-label={`Delete ${s.name}`} style={{ color: 'var(--danger)' }}>
                          <FiTrash2 size={12} />
                        </motion.button>
                      </div>
                    </div>

                    {editingMetaId === s._id && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ overflow: 'hidden', marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 10 }}>
                          <GlassInput type="text" label="Name" value={editMeta.name || s.name} onChange={(e) => setEditMeta({ ...editMeta, name: e.target.value })} />
                          <GlassInput type="text" label="Faculty" value={editMeta.faculty || ''} onChange={(e) => setEditMeta({ ...editMeta, faculty: e.target.value })} />
                          <GlassInput type="text" label="Faculty (Short)" value={editMeta.facultyShort || ''} onChange={(e) => setEditMeta({ ...editMeta, facultyShort: e.target.value })} />
                          <GlassInput type="number" label="Credits" min={0} value={editMeta.credits || 0} onChange={(e) => setEditMeta({ ...editMeta, credits: Number(e.target.value) })} />
                          <GlassInput type="number" label="Hours/Week" min={0} value={editMeta.hoursPerWeek || 0} onChange={(e) => setEditMeta({ ...editMeta, hoursPerWeek: Number(e.target.value) })} />
                          <GlassInput select label="Type" options={[{value:'Theory',label:'Theory'},{value:'Laboratory',label:'Laboratory'},{value:'Project',label:'Project'},{value:'Workshop',label:'Workshop'},{value:'Seminar',label:'Seminar'}]} value={editMeta.subjectType || 'Theory'} onChange={(e) => setEditMeta({ ...editMeta, subjectType: e.target.value })} />
                          <GlassInput type="text" label="Room" value={editMeta.room || ''} onChange={(e) => setEditMeta({ ...editMeta, room: e.target.value })} />
                          <GlassInput type="text" label="Building" value={editMeta.building || ''} onChange={(e) => setEditMeta({ ...editMeta, building: e.target.value })} />
                        </div>
                        <div style={{ display: 'flex', gap: 8, marginTop: 10, justifyContent: 'flex-end' }}>
                          <motion.button className="btn btn-primary btn-xs" whileTap={{ scale: 0.92 }} onClick={() => handleUpdateMetadata(s._id)}>Save Metadata</motion.button>
                          <motion.button className="btn btn-ghost btn-xs" whileTap={{ scale: 0.92 }} onClick={() => { setEditingMetaId(null); setEditMeta({}); }}>Cancel</motion.button>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
      )}

      {/* Conduct Class Modal */}
      {conductModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
            padding: 20,
          }}
          onClick={() => setConductModal(null)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="card"
            style={{ maxWidth: 480, width: '100%', padding: 24 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 style={{ fontSize: 15, fontWeight: 600 }}>
                <FiCalendar size={14} style={{ marginRight: 6 }} /> Conduct Class
              </h3>
              <button className="btn btn-ghost btn-xs" onClick={() => setConductModal(null)} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 18, color: 'var(--text-tertiary)' }}>✕</button>
            </div>
            <div style={{ fontSize: 13, marginBottom: 16, color: 'var(--text-secondary)' }}>
              For: <strong style={{ color: 'var(--primary)' }}>{conductModal.name}</strong>
              <span className="badge" style={{ marginLeft: 8, fontSize: 10, background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
                {conductModal.subjectType || 'Theory'}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 10 }}>
              <GlassInput type="text" label="Faculty" value={conductForm.faculty} onChange={(e) => setConductForm(f => ({ ...f, faculty: e.target.value }))} />
              <GlassInput type="text" label="Room" value={conductForm.room} onChange={(e) => setConductForm(f => ({ ...f, room: e.target.value }))} />
              <GlassInput type="text" label="Building" value={conductForm.building} onChange={(e) => setConductForm(f => ({ ...f, building: e.target.value }))} />
            </div>
            <GlassInput type="date" label="Date" value={conductForm.date} onChange={(e) => setConductForm(f => ({ ...f, date: e.target.value }))} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 }}>
              <GlassInput type="time" label="Start Time" value={conductForm.startTime} onChange={(e) => updateDurationFromTimes(e.target.value, conductForm.endTime)} />
              <GlassInput type="time" label="End Time" value={conductForm.endTime} onChange={(e) => updateDurationFromTimes(conductForm.startTime, e.target.value)} />
            </div>

            <GlassInput select label="Duration" options={[{value:'55 Minutes',label:'55 Minutes — Theory (1 unit)'},{value:'3 Hours',label:'3 Hours — Lab (3 units)'},{value:'4 Hours',label:'4 Hours — Lab (4 units)'}]} value={conductForm.duration} onChange={(e) => setConductForm(f => ({ ...f, duration: e.target.value }))} style={{ marginTop: 10 }} />

            <GlassInput multiline rows={2} label="Notes" value={conductForm.notes} onChange={(e) => setConductForm(f => ({ ...f, notes: e.target.value }))} placeholder="Topic covered, announcements, etc." style={{ marginTop: 10 }} />

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 18 }}>
              <motion.button className="btn btn-ghost" whileTap={{ scale: 0.95 }} onClick={() => setConductModal(null)}>
                Cancel
              </motion.button>
              <motion.button className="btn btn-primary" whileTap={{ scale: 0.95 }} onClick={handleConductClass}>
                <FiCalendar size={13} style={{ marginRight: 6 }} /> Conduct Now
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Users Tab */}
      {activeSection === 'users' && (
        <motion.div className="card" style={{ padding: 0, overflow: 'hidden' }} variants={itemVariants}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
              <FiUsers size={14} /> Registered Users
            </h3>
            <span className="badge badge-pending">{users.length} total</span>
          </div>
          {loading ? (
            <div>
              {[1, 2, 3].map((i) => (
                <div key={i} className="skeleton skeleton-table-row" style={{ margin: 0, borderRadius: 0 }} />
              ))}
            </div>
          ) : users.length === 0 ? (
            <div className="empty-state" style={{ padding: 40 }}>
              <span className="empty-state-icon">👥</span>
              <h3>No users found</h3>
            </div>
          ) : (
            <div className="table-container">
              <table className="modern-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                    <th style={{ width: 80 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <motion.tr key={u._id} variants={itemVariants}>
                      <td style={{ fontWeight: 500 }}>{u.name}</td>
                      <td className="text-sm text-muted">{u.email}</td>
                      <td>
                        <span className={`badge ${u.role === 'admin' ? 'badge-completed' : 'badge-pending'}`}>{u.role}</span>
                      </td>
                      <td className="text-sm text-muted">{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button className="btn btn-ghost btn-xs"
                          style={{ color: u.role === 'admin' ? 'var(--text-tertiary)' : 'var(--danger)' }}
                          onClick={() => handleDeleteUser(u._id, u.name)}
                          disabled={u.role === 'admin'}
                          title={u.role === 'admin' ? 'Cannot delete admin' : 'Delete user'}
                          aria-label={`Delete ${u.name}`}>
                          <FiTrash2 size={14} />
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  );
}
