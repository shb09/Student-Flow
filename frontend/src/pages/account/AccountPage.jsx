import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import CountUp from 'react-countup';
import toast from 'react-hot-toast';
import {
  FiUser, FiAward, FiMessageSquare, FiClock, FiCamera, FiTrash2, FiEdit2,
  FiSave, FiX, FiCheck, FiUpload, FiMail, FiShield, FiBookOpen, FiGrid,
  FiStar, FiTarget, FiTrendingUp, FiCalendar, FiLock, FiPlus, FiSend,
  FiChevronDown, FiRefreshCw, FiHeart, FiBarChart2,
} from 'react-icons/fi';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area,
} from 'recharts';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import GlassInput from '../../components/ui/GlassInput';

const TABS = [
  { key: 'profile', label: 'Profile', icon: <FiUser size={13} /> },
  { key: 'achievements', label: 'Achievements', icon: <FiAward size={13} /> },
  { key: 'feedback', label: 'Feedback', icon: <FiMessageSquare size={13} /> },
  { key: 'activity', label: 'Activity', icon: <FiClock size={13} /> },
];

const THEME_CARDS = [
  { key: 'dark', label: 'Dark', colors: ['#FF8A5B', '#050506'], desc: 'Ultra dark & warm', icon: '🔥' },
  { key: 'midnight', label: 'Midnight', colors: ['#6EA8FE', '#030712'], desc: 'Deep blue night', icon: '🌙' },
  { key: 'ocean', label: 'Ocean', colors: ['#18BFFF', '#02131B'], desc: 'Deep sea tones', icon: '🌊' },
  { key: 'aurora', label: 'Aurora', colors: ['#22C55E', '#02080A'], desc: 'Northern lights', icon: '🌌' },
  { key: 'graphite', label: 'Graphite', colors: ['#BDBDBD', '#090909'], desc: 'Sleek monochrome', icon: '⚫' },
];

const INTEREST_OPTIONS = [
  'AI', 'Web Dev', 'Machine Learning', 'Competitive Programming', 'DSA',
  'Cyber Security', 'Robotics', 'Cloud Computing', 'Blockchain', 'DevOps',
  'UI/UX', 'Data Science', 'IoT', 'AR/VR', 'Game Dev', 'Open Source',
];

const FEEDBACK_TYPES = [
  { key: 'suggestion', label: 'Suggestion', icon: '💡', color: 'var(--primary)' },
  { key: 'feature_request', label: 'Feature Request', icon: '🚀', color: 'var(--highlight)' },
  { key: 'bug_report', label: 'Bug Report', icon: '🐛', color: 'var(--danger)' },
  { key: 'complaint', label: 'Complaint', icon: '⚠️', color: 'var(--warning)' },
  { key: 'general', label: 'General', icon: '💬', color: 'var(--info)' },
];

const FEEDBACK_STATUS = {
  open: { label: 'Open', color: 'var(--success)' },
  read: { label: 'Read', color: 'var(--info)' },
  resolved: { label: 'Resolved', color: 'var(--primary)' },
  closed: { label: 'Closed', color: 'var(--text-tertiary)' },
};

function SectionCard({ title, icon, children, delay = 0 }) {
  return (
    <motion.div className="card" initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, type: 'spring', stiffness: 120, damping: 20 }}
      whileHover={{ y: -2, transition: { duration: 0.15 } }}
      style={{ position: 'relative', overflow: 'hidden' }}>
      {title && (
        <div className="flex-between" style={{ marginBottom: 16 }}>
          <h3 style={{ fontSize: 'var(--card-title)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
            {icon} {title}
          </h3>
        </div>
      )}
      {children}
    </motion.div>
  );
}

function StatItem({ label, value, suffix = '', icon, delay = 0 }) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 16, scale: 0.95 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ delay, type: 'spring', stiffness: 140, damping: 18 }}
      whileHover={{ y: -3, boxShadow: 'var(--shadow-md)', transition: { duration: 0.12 } }}
      style={{ padding: '14px 16px', borderRadius: 'var(--radius-md)', background: 'var(--bg-tertiary)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12 }}>
      <div style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--primary-bg)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.2 }}>
          {inView ? <CountUp end={value} duration={1.2} separator="," /> : 0}{suffix}
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 1 }}>{label}</div>
      </div>
    </motion.div>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
      transition={{ type: 'spring', stiffness: 200, damping: 22 }}
      whileHover={{ x: 4, transition: { duration: 0.12 } }}
      style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'var(--bg-tertiary)' }}>
      <div style={{ color: 'var(--primary)', flexShrink: 0, display: 'flex' }}>{icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 10.5, color: 'var(--text-tertiary)', fontWeight: 500, marginBottom: 1 }}>{label}</div>
        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value || '—'}</div>
      </div>
    </motion.div>
  );
}

function BadgeCard({ badge, delay = 0 }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, type: 'spring', stiffness: 200, damping: 18 }}
      whileHover={{ y: -4, scale: 1.05 }}
      style={{ textAlign: 'center', padding: '14px 10px', borderRadius: 'var(--radius-md)',
        background: badge.unlocked ? 'var(--primary-bg)' : 'var(--bg-tertiary)',
        border: `1px solid ${badge.unlocked ? 'var(--primary)' : 'var(--border)'}`,
        opacity: badge.unlocked ? 1 : 0.4, cursor: 'default', position: 'relative' }}>
      <div style={{ fontSize: 32, marginBottom: 4, filter: badge.unlocked ? 'none' : 'grayscale(1)' }}>
        {badge.unlocked ? badge.icon : '🔒'}
      </div>
      <div style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--text)', lineHeight: 1.2 }}>{badge.name}</div>
    </motion.div>
  );
}

function EmptyState({ icon, message, sub }) {
  return (
    <div style={{ textAlign: 'center', padding: '40px 20px' }}>
      <div style={{ fontSize: 32, marginBottom: 8 }}>{icon || '📋'}</div>
      <p style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{message}</p>
      {sub && <p style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 4 }}>{sub}</p>}
    </div>
  );
}

export default function AccountPage() {
  const { user, updateUser } = useAuth();
  const { theme: activeTheme, setTheme: setProfileTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(true);

  // Profile state
  const [profileData, setProfileData] = useState(null);
  const [stats, setStats] = useState(null);
  const [achievements, setAchievements] = useState([]);
  const [timeline, setTimeline] = useState([]);
  const [performanceData, setPerformanceData] = useState([]);
  const [perfRange, setPerfRange] = useState('week');
  const [bio, setBio] = useState(user?.bio || '');
  const [bioEditing, setBioEditing] = useState(false);
  const [interests, setInterests] = useState(user?.interests || []);
  const [privacy, setPrivacy] = useState(user?.privacy || {});
  const [coverImage, setCoverImage] = useState(user?.coverImage || '');
  const [avatarImage, setAvatarImage] = useState(user?.avatar || '');
  const [saving, setSaving] = useState(false);
  const [avatarMenu, setAvatarMenu] = useState(false);
  const [coverMenu, setCoverMenu] = useState(false);

  // Feedback state
  const [feedback, setFeedback] = useState([]);
  const [feedbackType, setFeedbackType] = useState('suggestion');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const { scrollY } = useScroll();
  const coverParallax = useTransform(scrollY, [0, 300], [0, 60]);

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const fetchProfile = useCallback(async () => {
    try {
      const [statsRes, achRes, timeRes, perfRes] = await Promise.all([
        API.get('/profile/stats'),
        API.get('/profile/achievements'),
        API.get('/profile/timeline'),
        API.get(`/profile/performance?range=${perfRange}`),
      ]);
      if (statsRes.data.success) setStats(statsRes.data.data);
      if (achRes.data.success) setAchievements(achRes.data.data);
      if (timeRes.data.success) setTimeline(timeRes.data.data);
      if (perfRes.data.success) setPerformanceData(perfRes.data.data);
    } catch (err) {
      if (err.response?.status !== 401) toast.error('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  }, [perfRange]);

  const fetchFeedback = useCallback(async () => {
    try {
      const res = await API.get('/feedback');
      setFeedback(res.data.data || []);
    } catch {}
  }, []);

  useEffect(() => { fetchProfile(); }, [fetchProfile]);
  useEffect(() => { fetchFeedback(); }, [fetchFeedback]);

  useEffect(() => {
    if (user) {
      setBio(user.bio || '');
      setInterests(user.interests || []);
      setPrivacy(user.privacy || {});
      setCoverImage(user.coverImage || '');
      setAvatarImage(user.avatar || '');
    }
  }, [user]);

  const handleCoverUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Max 5MB'); return; }
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target.result;
      setSaving(true);
      try {
        const res = await API.put('/profile/cover', { coverImage: dataUrl });
        if (res.data.success) {
          setCoverImage(dataUrl);
          updateUser({ coverImage: dataUrl });
          toast.success('Cover updated');
        }
      } catch { toast.error('Failed to save cover'); }
      finally { setSaving(false); }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleCoverRemove = async () => {
    setSaving(true);
    try {
      await API.delete('/profile/cover');
      setCoverImage('');
      updateUser({ coverImage: '' });
      toast.success('Cover removed');
    } catch { toast.error('Failed to remove cover'); }
    finally { setSaving(false); setCoverMenu(false); }
  };

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error('Max 2MB'); return; }
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target.result;
      setSaving(true);
      try {
        const res = await API.put('/profile/avatar', { avatar: dataUrl });
        if (res.data.success) {
          setAvatarImage(dataUrl);
          updateUser({ avatar: dataUrl });
          toast.success('Avatar updated');
        }
      } catch { toast.error('Failed to save avatar'); }
      finally { setSaving(false); }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
    setAvatarMenu(false);
  };

  const handleAvatarRemove = async () => {
    setSaving(true);
    try {
      await API.delete('/profile/avatar');
      setAvatarImage('');
      updateUser({ avatar: '' });
      toast.success('Avatar removed');
    } catch { toast.error('Failed to remove avatar'); }
    finally { setSaving(false); setAvatarMenu(false); }
  };

  const handleBioSave = async () => {
    if (bio.length > 150) { toast.error('Max 150 characters'); return; }
    setSaving(true);
    try {
      await API.put('/profile/bio', { bio });
      updateUser({ bio });
      toast.success('Bio updated');
      setBioEditing(false);
    } catch { toast.error('Failed to save bio'); }
    finally { setSaving(false); }
  };

  const toggleInterest = async (tag) => {
    const updated = interests.includes(tag)
      ? interests.filter(i => i !== tag)
      : [...interests, tag];
    setInterests(updated);
    try { await API.put('/profile/interests', { interests: updated }); updateUser({ interests: updated }); }
    catch { toast.error('Failed to update interests'); }
  };

  const handlePrivacyChange = async (key, value) => {
    const updated = { ...privacy, [key]: value };
    setPrivacy(updated);
    try { await API.put('/profile/privacy', updated); updateUser({ privacy: updated }); }
    catch { toast.error('Failed to update privacy'); }
  };

  const handleThemeChange = async (key) => {
    setProfileTheme(key);
    updateUser({ profileTheme: key });
    try { await API.put('/profile/theme', { profileTheme: key }); } catch {}
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!feedbackMessage.trim()) return;
    setSubmitting(true);
    try {
      await API.post('/feedback', { type: feedbackType, message: feedbackMessage.trim() });
      toast.success('Feedback submitted!');
      setFeedbackMessage('');
      setShowForm(false);
      fetchFeedback();
    } catch { toast.error('Failed to submit'); }
    finally { setSubmitting(false); }
  };

  const completionPercent = useMemo(() => {
    let pct = 0;
    if (coverImage) pct += 15;
    if (bio) pct += 20;
    if (user?.facultyAdvisor) pct += 15;
    if (interests.length > 0) pct += 20;
    if (avatarImage) pct += 15;
    if (user?.rollNumber) pct += 15;
    return Math.min(100, pct);
  }, [coverImage, bio, user, interests, avatarImage]);

  const missingItems = useMemo(() => {
    const items = [];
    if (!coverImage) items.push('Cover Image');
    if (!bio) items.push('Bio');
    if (!user?.facultyAdvisor) items.push('Faculty');
    if (interests.length === 0) items.push('Interests');
    if (!avatarImage) items.push('Profile Picture');
    return items;
  }, [coverImage, bio, user, interests, avatarImage]);

  if (loading && activeTab !== 'feedback') {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="page-header"><h1 style={{ fontSize: 'var(--heading)', fontWeight: 700, letterSpacing: '-0.02em' }}>Profile Center</h1></div>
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
        <h1 style={{ fontSize: 'var(--heading)', fontWeight: 700, letterSpacing: '-0.02em' }}>Profile Center</h1>
        <p className="text-muted" style={{ fontSize: 13 }}>Profile, achievements, and feedback</p>
      </div>

      {/* Animated Pill Tabs */}
      <div style={{
        display: 'flex', gap: 6, marginBottom: 24, padding: 4,
        background: 'rgba(255,255,255,0.03)',
        borderRadius: 14,
        border: '1px solid rgba(255,255,255,0.05)',
        position: 'relative',
      }}>
        {TABS.map(tab => (
          <motion.button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            style={{
              flex: 1, padding: '10px 16px', borderRadius: 11, border: 'none',
              background: 'transparent',
              color: activeTab === tab.key ? 'white' : 'rgba(255,255,255,0.4)',
              cursor: 'pointer', fontSize: 13, fontWeight: activeTab === tab.key ? 600 : 450,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              fontFamily: 'var(--font)',
              position: 'relative',
              transition: 'color 0.25s ease',
            }}
          >
            {activeTab === tab.key && (
              <motion.div
                layoutId="accountPill"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                style={{
                  position: 'absolute', inset: 0, borderRadius: 11,
                  background: 'linear-gradient(135deg, rgba(93,168,255,0.25), rgba(93,168,255,0.08))',
                  boxShadow: '0 0 20px rgba(93,168,255,0.1), 0 0 1px rgba(93,168,255,0.2)',
                }}
              />
            )}
            <span style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 8 }}>
              {tab.icon} {tab.label}
            </span>
          </motion.button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>

          {/* ─── PROFILE TAB ─── */}
          {activeTab === 'profile' && (
            <div>
              {/* ─── Facebook/Discord-style Profile Header ─── */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{ position: 'relative', marginBottom: 24 }}
              >
                {/* Cover Image */}
                <div style={{
                  position: 'relative', height: 300, borderRadius: 'var(--radius-lg)',
                  overflow: 'hidden',
                }}>
                  <motion.div
                    style={{
                      position: 'absolute', inset: -20,
                      background: coverImage
                        ? `url(${coverImage}) center/cover no-repeat`
                        : 'linear-gradient(135deg, var(--primary), var(--highlight), var(--support))',
                      y: coverParallax,
                    }}
                  />
                  {!coverImage && (
                    <div style={{
                      position: 'absolute', inset: 0,
                      background: 'linear-gradient(135deg, rgba(0,0,0,0.3), rgba(0,0,0,0.1))',
                      backdropFilter: 'blur(1px)',
                    }} />
                  )}
                  <div style={{
                    position: 'absolute', inset: 0,
                    background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 50%)',
                    zIndex: 2,
                  }} />

                  {/* Upload Cover Button */}
                  <div style={{ position: 'absolute', top: 14, right: 14, zIndex: 10 }}>
                    <motion.button
                      whileHover={{ scale: 1.06 }}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => setCoverMenu(!coverMenu)}
                      style={{
                        width: 38, height: 38, borderRadius: '50%', border: 'none',
                        background: 'rgba(0,0,0,0.45)',
                        backdropFilter: 'blur(8px)',
                        color: 'white', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'background 0.2s',
                      }}
                      title="Upload Cover"
                    >
                      <FiCamera size={16} />
                    </motion.button>
                    <AnimatePresence>
                      {coverMenu && (
                        <motion.div
                          initial={{ opacity: 0, y: -6, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -6, scale: 0.95 }}
                          style={{
                            position: 'absolute', top: 44, right: 0, zIndex: 10,
                            background: 'var(--surface-solid)',
                            border: '1px solid var(--border)',
                            borderRadius: 'var(--radius-md)', padding: 6, minWidth: 170,
                            boxShadow: 'var(--shadow-lg)',
                          }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <label style={{
                            display: 'flex', alignItems: 'center', gap: 8,
                            padding: '8px 12px', fontSize: 12.5, cursor: 'pointer',
                            borderRadius: 6, color: 'var(--text)', fontWeight: 500,
                          }}>
                            <FiUpload size={13} /> Upload Image
                            <input type="file" accept="image/*" hidden onChange={handleCoverUpload} />
                          </label>
                          {coverImage && (
                            <motion.button
                              whileHover={{ x: 2 }}
                              onClick={handleCoverRemove}
                              style={{
                                display: 'flex', alignItems: 'center', gap: 8,
                                padding: '8px 12px', fontSize: 12.5, cursor: 'pointer',
                                borderRadius: 6, border: 'none', background: 'none',
                                color: 'var(--danger)', fontWeight: 500, width: '100%',
                                fontFamily: 'var(--font)',
                              }}
                            >
                              <FiTrash2 size={13} /> Remove Cover
                            </motion.button>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Avatar overlapping cover */}
                <div style={{ display: 'flex', justifyContent: 'center', marginTop: -64 }}>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 16, delay: 0.1 }}
                    style={{ position: 'relative' }}
                  >
                    <div style={{
                      width: 128, height: 128, borderRadius: '50%',
                      border: '4px solid var(--surface-solid)',
                      overflow: 'hidden',
                      boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
                      position: 'relative',
                    }}>
                      {avatarImage ? (
                        <img src={avatarImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{
                          width: '100%', height: '100%',
                          background: 'linear-gradient(135deg, var(--primary), var(--highlight))',
                          color: 'white', display: 'flex', alignItems: 'center',
                          justifyContent: 'center', fontSize: 40, fontWeight: 700,
                        }}>
                          {initials}
                        </div>
                      )}
                    </div>

                    {/* Upload Avatar Button */}
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setAvatarMenu(!avatarMenu)}
                      style={{
                        position: 'absolute', bottom: 2, right: 2,
                        width: 32, height: 32, borderRadius: '50%', border: '2px solid var(--surface-solid)',
                        background: 'rgba(0,0,0,0.5)',
                        backdropFilter: 'blur(8px)',
                        color: 'white', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'background 0.2s',
                      }}
                      title="Change Avatar"
                    >
                      <FiCamera size={13} />
                    </motion.button>
                    <AnimatePresence>
                      {avatarMenu && (
                        <motion.div
                          initial={{ opacity: 0, y: -4, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -4, scale: 0.95 }}
                          style={{
                            position: 'absolute', top: -8, left: '50%', transform: 'translateX(-50%)',
                            marginBottom: 8,
                            background: 'var(--surface-solid)',
                            border: '1px solid var(--border)',
                            borderRadius: 'var(--radius-md)', padding: 6, minWidth: 170,
                            boxShadow: 'var(--shadow-lg)',
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setAvatarMenu(false);
                          }}
                        >
                          <label style={{
                            display: 'flex', alignItems: 'center', gap: 8,
                            padding: '8px 12px', fontSize: 12.5, cursor: 'pointer',
                            borderRadius: 6, color: 'var(--text)', fontWeight: 500,
                          }}>
                            <FiUpload size={13} /> Upload Photo
                            <input type="file" accept="image/*" hidden onChange={handleAvatarUpload} />
                          </label>
                          {avatarImage && (
                            <motion.button
                              whileHover={{ x: 2 }}
                              onClick={handleAvatarRemove}
                              style={{
                                display: 'flex', alignItems: 'center', gap: 8,
                                padding: '8px 12px', fontSize: 12.5, cursor: 'pointer',
                                borderRadius: 6, border: 'none', background: 'none',
                                color: 'var(--danger)', fontWeight: 500, width: '100%',
                                fontFamily: 'var(--font)',
                              }}
                            >
                              <FiTrash2 size={13} /> Remove Photo
                            </motion.button>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </div>

                {/* Name and Role centered */}
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15, duration: 0.4 }}
                  style={{ textAlign: 'center', marginTop: 12 }}
                >
                  <h2 style={{ fontSize: 24, fontWeight: 700 }}>{user?.name}</h2>
                  <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: 5,
                    marginTop: 4, padding: '4px 14px', borderRadius: 20,
                    background: 'var(--primary-bg)', color: 'var(--primary)',
                    fontSize: 12, fontWeight: 600,
                  }}>
                    <FiShield size={11} /> {user?.role}
                  </div>
                </motion.div>
              </motion.div>

              {/* Profile Content */}
              <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <SectionCard delay={0.15}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <InfoRow icon={<FiUser size={13} />} label="Full Name" value={user?.name} />
                      {!privacy?.hideEmail && <InfoRow icon={<FiMail size={13} />} label="Email" value={user?.email} />}
                      <InfoRow icon={<FiBookOpen size={13} />} label="Roll Number" value={user?.rollNumber} />
                      <InfoRow icon={<FiGrid size={13} />} label="Branch" value={user?.branch} />
                      <InfoRow icon={<FiCalendar size={13} />} label="Year" value={user?.year} />
                      <InfoRow icon={<FiTarget size={13} />} label="Section" value={user?.section} />
                      {user?.facultyAdvisor && <InfoRow icon={<FiStar size={13} />} label="Faculty Advisor" value={user.facultyAdvisor} />}
                      <InfoRow icon={<FiClock size={13} />} label="Member Since" value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'} />
                    </div>
                  </SectionCard>

                  <SectionCard title="Academic Info" icon={<FiBookOpen size={16} />} delay={0.2}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      {[
                        { label: 'Branch', value: user?.branch || '—', icon: '🎓' },
                        { label: 'Year', value: user?.year || '—', icon: '📚' },
                        { label: 'Section', value: user?.section || '—', icon: '🏫' },
                        { label: 'Roll Number', value: user?.rollNumber || '—', icon: '🆔' },
                      ].map((item, i) => (
                        <motion.div key={item.label} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.25 + i * 0.04 }}
                          whileHover={{ y: -2, boxShadow: 'var(--shadow-sm)' }}
                          style={{ padding: '12px', borderRadius: 'var(--radius-md)', background: 'var(--bg-tertiary)', border: '1px solid var(--border)', textAlign: 'center' }}>
                          <div style={{ fontSize: 20, marginBottom: 4 }}>{item.icon}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-tertiary)', fontWeight: 500 }}>{item.label}</div>
                          <div style={{ fontSize: 13, fontWeight: 600, marginTop: 1 }}>{item.value}</div>
                        </motion.div>
                      ))}
                    </div>
                  </SectionCard>

                  <SectionCard title="Bio" icon={<FiEdit2 size={16} />} delay={0.25}>
                    {bioEditing ? (
                      <div>
                        <GlassInput multiline rows={4} maxLength={150} label="Bio" value={bio} onChange={e => setBio(e.target.value)} />
                        <div className="flex-between" style={{ marginBottom: 8 }}>
                          <span style={{ fontSize: 10.5, color: 'var(--text-tertiary)' }}>{bio.length}/150</span>
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <motion.button className="btn btn-primary btn-sm" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={handleBioSave} disabled={saving}>
                            <FiSave size={12} /> Save
                          </motion.button>
                          <motion.button className="btn btn-ghost btn-sm" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => { setBioEditing(false); setBio(user?.bio || ''); }}>
                            Cancel
                          </motion.button>
                        </div>
                      </div>
                    ) : (
                      <div onClick={() => setBioEditing(true)} style={{ cursor: 'pointer' }}>
                        {bio ? (
                          <p style={{ fontSize: 13, color: 'var(--text-secondary)', fontStyle: 'italic', lineHeight: 1.6 }}>&ldquo;{bio}&rdquo;</p>
                        ) : (
                          <p style={{ fontSize: 13, color: 'var(--text-tertiary)' }}>Click to add a bio... <FiEdit2 size={12} style={{ marginLeft: 4 }} /></p>
                        )}
                      </div>
                    )}
                  </SectionCard>

                  <SectionCard title="Interests" icon={<FiStar size={16} />} delay={0.3}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {INTEREST_OPTIONS.map((tag, i) => (
                        <motion.button key={tag} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.35 + i * 0.02 }} whileHover={{ scale: 1.08, y: -1 }} whileTap={{ scale: 0.92 }}
                          onClick={() => toggleInterest(tag)}
                          style={{
                            padding: '6px 14px', fontSize: 11.5, fontWeight: 500,
                            background: interests.includes(tag) ? 'var(--primary)' : 'var(--bg-tertiary)',
                            color: interests.includes(tag) ? 'white' : 'var(--text-secondary)',
                            border: `1px solid ${interests.includes(tag) ? 'transparent' : 'var(--border)'}`,
                            cursor: 'pointer', borderRadius: 'var(--radius-full)',
                            transition: 'all 0.15s ease',
                          }}>
                          {interests.includes(tag) ? <FiCheck size={10} style={{ marginRight: 4 }} /> : <FiPlus size={10} style={{ marginRight: 4 }} />}
                          {tag}
                        </motion.button>
                      ))}
                    </div>
                  </SectionCard>

                  <SectionCard title="Privacy" icon={<FiLock size={16} />} delay={0.35}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {[
                        { key: 'hideEmail', label: 'Hide Email', desc: 'Keep your email private' },
                        { key: 'hideAttendance', label: 'Hide Attendance', desc: 'Hide attendance stats' },
                        { key: 'hideAvatar', label: 'Hide Avatar', desc: 'Show initials instead' },
                        { key: 'hideAchievements', label: 'Hide Achievements', desc: 'Keep badges private' },
                      ].map((item, i) => (
                        <motion.div key={item.key} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.4 + i * 0.04 }}
                          className="flex-between" style={{ padding: '8px 12px', borderRadius: 'var(--radius-md)', background: 'var(--bg-tertiary)' }}>
                          <div>
                            <span style={{ fontSize: 13, fontWeight: 500 }}>{item.label}</span>
                            <p style={{ fontSize: 10.5, color: 'var(--text-tertiary)', marginTop: 1 }}>{item.desc}</p>
                          </div>
                          <GlassInput type="checkbox" checked={privacy[item.key] || false} onChange={() => handlePrivacyChange(item.key, !privacy[item.key])} />
                        </motion.div>
                      ))}
                    </div>
                  </SectionCard>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <SectionCard title="Profile Completion" icon={<FiTarget size={16} />} delay={0.15}>
                    <div style={{ marginBottom: 12 }}>
                      <div className="flex-between" style={{ marginBottom: 6 }}>
                        <span style={{ fontSize: 13, fontWeight: 600 }}>{completionPercent}%</span>
                        {completionPercent === 100 && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ fontSize: 11, color: 'var(--success)', fontWeight: 600 }}>Complete! 🎉</motion.span>}
                      </div>
                      <div style={{ height: 6, background: 'var(--bg-tertiary)', borderRadius: 3, overflow: 'hidden' }}>
                        <motion.div initial={{ width: 0 }} animate={{ width: `${completionPercent}%` }}
                          transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
                          style={{ height: '100%', borderRadius: 3, background: 'linear-gradient(90deg, var(--primary), var(--highlight))' }} />
                      </div>
                    </div>
                    {missingItems.length > 0 && <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>Missing: {missingItems.join(', ')}</div>}
                  </SectionCard>

                  <SectionCard title="Statistics" icon={<FiTrendingUp size={16} />} delay={0.2}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <StatItem label="Tasks Completed" value={stats?.completedTasks || 0} icon={<FiCheck size={16} />} delay={0.25} />
                      <StatItem label="Attendance" value={stats?.attendancePct || 0} suffix="%" icon={<FiTarget size={16} />} delay={0.28} />
                      <StatItem label="Study Streak" value={stats?.studyStreak || 0} suffix=" days" icon={<FiHeart size={16} />} delay={0.31} />
                      <StatItem label="Productivity" value={stats?.productivityScore || 0} icon={<FiStar size={16} />} delay={0.34} />
                      <StatItem label="Study Sessions" value={stats?.totalStudySessions || 0} icon={<FiBookOpen size={16} />} delay={0.37} />
                      <StatItem label="Subjects" value={stats?.subjectsTracked || 0} icon={<FiGrid size={16} />} delay={0.4} />
                      <StatItem label="Hours Focused" value={stats?.totalHoursFocused || 0} icon={<FiClock size={16} />} delay={0.43} />
                      <StatItem label="Weekly Rank" value={stats?.weeklyRank || 1} icon={<FiAward size={16} />} delay={0.46} />
                    </div>
                  </SectionCard>

                  <SectionCard title="Profile Theme" icon={<FiRefreshCw size={16} />} delay={0.4}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 8 }}>
                      {THEME_CARDS.map((t, i) => (
                        <motion.button key={t.key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.45 + i * 0.04 }} whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.96 }}
                          onClick={() => handleThemeChange(t.key)}
                          style={{
                            padding: '10px', borderRadius: 'var(--radius-md)',
                            background: `linear-gradient(135deg, ${t.colors[0]}, ${t.colors[1]})`,
                            border: activeTheme === t.key ? '2px solid var(--primary)' : '2px solid var(--border)',
                            cursor: 'pointer', textAlign: 'center', position: 'relative', overflow: 'hidden',
                          }}>
                          {activeTheme === t.key && (
                            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                              style={{ position: 'absolute', top: 4, right: 4, width: 16, height: 16, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <FiCheck size={9} color="white" />
                            </motion.div>
                          )}
                          <div style={{ fontSize: 11, fontWeight: 600, color: 'white', textShadow: '0 1px 3px rgba(0,0,0,0.3)' }}>{t.label}</div>
                          <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.6)', marginTop: 2 }}>{t.desc}</div>
                        </motion.button>
                      ))}
                    </div>
                  </SectionCard>
                </div>
              </div>
            </div>
          )}

          {/* ─── ACHIEVEMENTS TAB ─── */}
          {activeTab === 'achievements' && (
            <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <SectionCard title="Badges" icon={<FiAward size={16} />} delay={0.1}>
                  {achievements.length > 0 && !privacy?.hideAchievements ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: 8 }}>
                      {achievements.map((badge, i) => <BadgeCard key={badge._id} badge={badge} delay={0.15 + i * 0.03} />)}
                    </div>
                  ) : (
                    <EmptyState icon="🏆" message={privacy?.hideAchievements ? 'Achievements are hidden' : 'No achievements yet'} sub="Complete tasks and maintain streaks to earn badges" />
                  )}
                </SectionCard>

                <SectionCard title="Statistics" icon={<FiBarChart2 size={16} />} delay={0.15}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <StatItem label="Tasks Completed" value={stats?.completedTasks || 0} icon={<FiCheck size={16} />} delay={0.2} />
                    <StatItem label="Study Streak" value={stats?.studyStreak || 0} suffix=" days" icon={<FiHeart size={16} />} delay={0.23} />
                    <StatItem label="Attendance" value={stats?.attendancePct || 0} suffix="%" icon={<FiTarget size={16} />} delay={0.26} />
                    <StatItem label="Productivity" value={stats?.productivityScore || 0} icon={<FiStar size={16} />} delay={0.29} />
                  </div>
                </SectionCard>
              </div>

              <div>
                <SectionCard title="Performance" icon={<FiTrendingUp size={16} />} delay={0.1}>
                  <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
                    {['week', 'month', 'semester', 'year'].map(r => (
                      <motion.button key={r} className={`btn btn-${perfRange === r ? 'primary' : 'ghost'} btn-xs`}
                        whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.95 }}
                        onClick={() => setPerfRange(r)} style={{ textTransform: 'capitalize' }}>
                        {r === 'semester' ? 'Semester' : r}
                      </motion.button>
                    ))}
                  </div>
                  <ResponsiveContainer width="100%" height={240}>
                    <AreaChart data={performanceData} margin={{ top: 0, right: 0, left: -16, bottom: 0 }}>
                      <defs>
                        <linearGradient id="perfGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.3} />
                          <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-tertiary)', fontSize: 10 }} tickFormatter={v => v?.slice(5) || ''} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-tertiary)', fontSize: 10 }} allowDecimals={false} />
                      <Tooltip contentStyle={{ background: 'var(--surface-solid)', border: '1px solid var(--border)', borderRadius: 10, boxShadow: 'var(--shadow-md)' }} labelStyle={{ fontSize: 12 }} />
                      <Area type="monotone" dataKey="tasksCompleted" stroke="var(--primary)" fill="url(#perfGrad)" strokeWidth={2} dot={false} />
                      <Area type="monotone" dataKey="tasksCreated" stroke="var(--highlight)" fill="none" strokeWidth={1.5} strokeDasharray="4 4" dot={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </SectionCard>
              </div>
            </div>
          )}

          {/* ─── FEEDBACK TAB ─── */}
          {activeTab === 'feedback' && (
            <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))' }}>
              <SectionCard icon={<FiMessageSquare size={16} />} delay={0.1}>
                <div className="flex-between" style={{ marginBottom: 16 }}>
                  <h3 style={{ fontSize: 'var(--card-title)', fontWeight: 600 }}>{showForm ? '✍️ New Feedback' : '💬 Submit Feedback'}</h3>
                  {!showForm && (
                    <motion.button className="btn btn-primary btn-sm" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => setShowForm(true)}>
                      <FiSend size={12} /> New
                    </motion.button>
                  )}
                </div>
                <AnimatePresence>
                  {showForm && (
                    <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} onSubmit={handleFeedbackSubmit}>
                      <div style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
                        {FEEDBACK_TYPES.map(t => (
                          <motion.button key={t.key} type="button" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                            onClick={() => setFeedbackType(t.key)}
                            className={`btn btn-xs ${feedbackType === t.key ? 'btn-primary' : 'btn-ghost'}`}>
                            {t.icon} {t.label}
                          </motion.button>
                        ))}
                      </div>
                      <div className="form-group">
                        <GlassInput multiline rows={4} placeholder="Describe your feedback..." value={feedbackMessage}
                          onChange={e => setFeedbackMessage(e.target.value)} required />
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <motion.button type="submit" className="btn btn-primary" disabled={submitting || !feedbackMessage.trim()}
                          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                          <FiSend size={14} /> {submitting ? 'Sending...' : 'Send'}
                        </motion.button>
                        <motion.button type="button" className="btn btn-ghost" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                          onClick={() => { setShowForm(false); setFeedbackMessage(''); }}>
                          Cancel
                        </motion.button>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
                {!showForm && <p className="text-muted text-sm">Share your thoughts, suggestions, or report an issue.</p>}
              </SectionCard>

              <SectionCard icon={<FiClock size={16} />} delay={0.15}>
                <h3 style={{ fontSize: 'var(--card-title)', fontWeight: 600, marginBottom: 16 }}>📋 History</h3>
                {feedback.length === 0 ? (
                  <EmptyState icon="💬" message="No feedback yet" sub="Be the first to share your thoughts!" />
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {feedback.map((item, i) => {
                      const typeInfo = FEEDBACK_TYPES.find(t => t.key === item.type) || FEEDBACK_TYPES[4];
                      const statusInfo = FEEDBACK_STATUS[item.status] || FEEDBACK_STATUS.open;
                      return (
                        <motion.div key={item._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.03 }} whileHover={{ x: 2 }}
                          style={{ padding: '12px 14px', borderRadius: 'var(--radius-md)', background: 'var(--bg-tertiary)', border: '1px solid var(--border)' }}>
                          <div className="flex-between" style={{ marginBottom: 6 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span>{typeInfo.icon}</span>
                              <span style={{ fontSize: 12, fontWeight: 600, color: typeInfo.color }}>{typeInfo.label}</span>
                            </div>
                            <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 12, background: `${statusInfo.color}18`, color: statusInfo.color }}>
                              {statusInfo.label}
                            </span>
                          </div>
                          <p style={{ fontSize: 12.5, lineHeight: 1.5, marginBottom: item.adminReply ? 8 : 0 }}>{item.message}</p>
                          {item.adminReply && (
                            <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                              style={{ padding: '8px 10px', borderRadius: 'var(--radius-sm)', background: 'var(--primary-bg)', marginTop: 8, borderLeft: '2px solid var(--primary)' }}>
                              <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--primary)', marginBottom: 2 }}>Admin Reply</div>
                              <p style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>{item.adminReply}</p>
                            </motion.div>
                          )}
                          <div style={{ fontSize: 10, color: 'var(--text-tertiary)', marginTop: 6 }}>
                            {new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </SectionCard>
            </div>
          )}

          {/* ─── ACTIVITY TAB ─── */}
          {activeTab === 'activity' && (
            <SectionCard icon={<FiClock size={16} />} delay={0.1}>
              <h3 style={{ fontSize: 'var(--card-title)', fontWeight: 600, marginBottom: 16 }}>📋 Activity History</h3>
              {timeline.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                  {timeline.map((item, i) => (
                    <motion.div key={item._id || i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.15 + i * 0.03 }}
                      style={{ borderLeft: '2px solid var(--border)', paddingLeft: 16, paddingBottom: i < timeline.length - 1 ? 14 : 0, position: 'relative' }}>
                      <div style={{ position: 'absolute', left: -5, top: 2, width: 8, height: 8, borderRadius: '50%', background: item.type === 'achievement' ? 'var(--warning)' : 'var(--primary)' }} />
                      <div className="flex-between" style={{ gap: 8 }}>
                        <div>
                          <span style={{ fontSize: 13, fontWeight: 500 }}>{item.icon || '•'} {item.description}</span>
                          <div style={{ fontSize: 10.5, color: 'var(--text-tertiary)', marginTop: 1 }}>
                            {item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <EmptyState icon="📜" message="No activity yet" sub="Your recent actions will appear here" />
              )}
            </SectionCard>
          )}

        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
