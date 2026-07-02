import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CountUp from 'react-countup';
import { useInView } from 'react-intersection-observer';
import toast from 'react-hot-toast';
import {
  FiCamera, FiTrash2, FiEdit2, FiSave, FiX, FiCheck, FiUpload,
  FiUser, FiMail, FiShield, FiClock, FiBookOpen, FiAward,
  FiGrid, FiStar, FiTarget, FiTrendingUp, FiCalendar,
  FiLock, FiEye, FiEyeOff, FiRefreshCw, FiPlus,
  FiChevronRight, FiHeart,
} from 'react-icons/fi';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import GlassInput from '../../components/ui/GlassInput';
import API from '../../services/api';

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

const INITIAL_ACTIVITIES = [
  { type: 'joined', description: 'Joined StudentFlow', icon: '🚀' },
  { type: 'onboarding', description: 'Completed onboarding', icon: '✅' },
];

function ParticleBackground() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    const particles = Array.from({ length: 40 }, () => ({
      x: Math.random() * canvas.offsetWidth,
      y: Math.random() * canvas.offsetHeight,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 2 + 1,
    }));
    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.15)';
        ctx.fill();
      });
      animId = requestAnimationFrame(animate);
    };
    animate();
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0 }} />;
}

function SpotlightEffect({ containerRef }) {
  const [pos, setPos] = useState({ x: 50, y: 50 });
  useEffect(() => {
    const el = containerRef?.current;
    if (!el) return;
    const handler = (e) => {
      const rect = el.getBoundingClientRect();
      setPos({
        x: ((e.clientX - rect.left) / rect.width) * 100,
        y: ((e.clientY - rect.top) / rect.height) * 100,
      });
    };
    el.addEventListener('mousemove', handler);
    return () => el.removeEventListener('mousemove', handler);
  }, [containerRef]);
  return (
    <div
      style={{
        position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1,
        background: `radial-gradient(circle at ${pos.x}% ${pos.y}%, rgba(255,255,255,0.04) 0%, transparent 60%)`,
        transition: 'background 0.3s ease',
      }}
    />
  );
}

function WebcamModal({ onCapture, onClose }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } })
      .then(s => { setStream(s); if (videoRef.current) videoRef.current.srcObject = s; })
      .catch(() => setError('Camera access denied'));
    return () => { stream?.getTracks().forEach(t => t.stop()); };
  }, []);

  const handleCapture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    canvas.getContext('2d').drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    stream?.getTracks().forEach(t => t.stop());
    setStream(null);
    onCapture(dataUrl);
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
        style={{ background: 'var(--surface-solid)', borderRadius: 20, padding: 24, maxWidth: 500, width: '100%', border: '1px solid var(--border)' }}
        onClick={e => e.stopPropagation()}
      >
        <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>Capture from Webcam</h3>
        {error ? (
          <p style={{ color: 'var(--danger)', textAlign: 'center', padding: 40 }}>{error}</p>
        ) : (
          <div style={{ borderRadius: 12, overflow: 'hidden', background: '#000', marginBottom: 16, position: 'relative' }}>
            <video ref={videoRef} autoPlay playsInline muted style={{ width: '100%', display: 'block' }} />
          </div>
        )}
        <canvas ref={canvasRef} style={{ display: 'none' }} />
        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <motion.button className="btn btn-outline" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={onClose}>Cancel</motion.button>
          <motion.button className="btn btn-primary" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleCapture} disabled={!!error}>
            <FiCamera size={14} /> Capture
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function ImageCropperModal({ image, onSave, onClose }) {
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const imgRef = useRef(null);

  const handleWheel = (e) => {
    e.preventDefault();
    setScale(s => Math.max(0.5, Math.min(3, s - e.deltaY * 0.001)));
  };

  const handleMouseDown = (e) => {
    setDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = (e) => {
    if (!dragging) return;
    setPosition({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };

  const handleMouseUp = () => setDragging(false);

  const handleSave = () => {
    const canvas = document.createElement('canvas');
    const size = 400;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const img = imgRef.current;
    if (!img) return;
    ctx.translate(size / 2, size / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(scale, scale);
    ctx.drawImage(img, -img.naturalWidth / 2 + position.x / scale, -img.naturalHeight / 2 + position.y / scale);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    onSave(dataUrl);
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
        style={{ background: 'var(--surface-solid)', borderRadius: 20, padding: 24, maxWidth: 480, width: '100%', border: '1px solid var(--border)' }}
        onClick={e => e.stopPropagation()}
      >
        <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>Crop Image</h3>
        <p className="text-muted text-sm" style={{ marginBottom: 16 }}>Scroll to zoom, drag to reposition</p>
        <div
          style={{ borderRadius: 12, overflow: 'hidden', background: '#000', marginBottom: 16, position: 'relative', height: 300, cursor: dragging ? 'grabbing' : 'grab' }}
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <div style={{
            position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
          }}>
            <img
              ref={imgRef}
              src={image}
              alt="crop"
              draggable={false}
              style={{
                maxWidth: '100%', maxHeight: '100%', objectFit: 'contain',
                transform: `translate(${position.x}px, ${position.y}px) scale(${scale}) rotate(${rotation}deg)`,
                transition: dragging ? 'none' : 'transform 0.15s ease',
              }}
            />
          </div>
          <div style={{
            position: 'absolute', inset: '15%', border: '2px dashed rgba(255,255,255,0.4)',
            borderRadius: '50%', pointerEvents: 'none', boxShadow: '0 0 0 999px rgba(0,0,0,0.3)',
          }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)', minWidth: 36 }}>Zoom</span>
          <GlassInput type="range" min={0.5} max={3} step={0.1} value={scale} onChange={e => setScale(parseFloat(e.target.value))} />
          <span style={{ fontSize: 12, color: 'var(--text-secondary)', minWidth: 36, textAlign: 'right' }}>{Math.round(scale * 100)}%</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)', minWidth: 36 }}>Rotate</span>
          <GlassInput type="range" min={0} max={360} step={1} value={rotation} onChange={e => setRotation(parseInt(e.target.value))} />
          <span style={{ fontSize: 12, color: 'var(--text-secondary)', minWidth: 36, textAlign: 'right' }}>{rotation}°</span>
        </div>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <motion.button className="btn btn-outline" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={onClose}>Cancel</motion.button>
          <motion.button className="btn btn-primary" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleSave}>
            <FiCheck size={14} /> Apply
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function SectionCard({ title, icon, children, delay = 0, className = '' }) {
  return (
    <motion.div
      className={`card ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, type: 'spring', stiffness: 120, damping: 20 }}
      whileHover={{ y: -2, transition: { duration: 0.15 } }}
      style={{ position: 'relative', overflow: 'hidden' }}
    >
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
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 16, scale: 0.95 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ delay, type: 'spring', stiffness: 140, damping: 18 }}
      whileHover={{ y: -3, boxShadow: 'var(--shadow-md)', transition: { duration: 0.12 } }}
      style={{
        padding: '14px 16px', borderRadius: 'var(--radius-md)',
        background: 'var(--bg-tertiary)', border: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', gap: 12,
      }}
    >
      <div style={{
        width: 38, height: 38, borderRadius: 10,
        background: 'var(--primary-bg)', color: 'var(--primary)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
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
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: 'spring', stiffness: 200, damping: 22 }}
      whileHover={{ x: 4, transition: { duration: 0.12 } }}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '10px 14px', borderRadius: 'var(--radius-md)',
        background: 'var(--bg-tertiary)',
      }}
    >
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
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, type: 'spring', stiffness: 200, damping: 18 }}
      whileHover={{ y: -4, scale: 1.05 }}
      style={{
        textAlign: 'center', padding: '14px 10px',
        borderRadius: 'var(--radius-md)',
        background: badge.unlocked ? 'var(--primary-bg)' : 'var(--bg-tertiary)',
        border: `1px solid ${badge.unlocked ? 'var(--primary)' : 'var(--border)'}`,
        opacity: badge.unlocked ? 1 : 0.4,
        cursor: 'default', position: 'relative',
      }}
    >
      <div style={{ fontSize: 32, marginBottom: 4, filter: badge.unlocked ? 'none' : 'grayscale(1)' }}>
        {badge.unlocked ? badge.icon : '🔒'}
      </div>
      <div style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--text)', lineHeight: 1.2 }}>{badge.name}</div>
      <div style={{
        position: 'absolute', bottom: '100%', left: '50%', transform: 'translateX(-50%)',
        background: 'var(--surface-solid)', border: '1px solid var(--border)',
        borderRadius: 8, padding: '6px 10px', fontSize: 10.5, color: 'var(--text-secondary)',
        whiteSpace: 'nowrap', opacity: 0, pointerEvents: 'none',
        transition: 'opacity 0.15s ease', marginBottom: 4,
      }}
      className="badge-tooltip"
      onMouseEnter={e => { e.currentTarget.style.opacity = '1'; }}
      onMouseLeave={e => { e.currentTarget.style.opacity = '0'; }}
      >
        {badge.description}
      </div>
    </motion.div>
  );
}

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const pageRef = useRef(null);

  const [profileData, setProfileData] = useState(null);
  const [stats, setStats] = useState(null);
  const [achievements, setAchievements] = useState([]);
  const [timeline, setTimeline] = useState([]);
  const [performanceData, setPerformanceData] = useState([]);
  const [perfRange, setPerfRange] = useState('week');
  const [loading, setLoading] = useState(true);

  const [bio, setBio] = useState(user?.bio || '');
  const [bioEditing, setBioEditing] = useState(false);
  const [interests, setInterests] = useState(user?.interests || []);
  const [privacy, setPrivacy] = useState(user?.privacy || {});
  const { theme: activeTheme, setTheme: setProfileTheme } = useTheme();

  const [showWebcam, setShowWebcam] = useState(false);
  const [cropImage, setCropImage] = useState(null);
  const [cropTarget, setCropTarget] = useState(null);
  const [avatarMenu, setAvatarMenu] = useState(false);
  const [coverMenu, setCoverMenu] = useState(false);
  const [coverImage, setCoverImage] = useState(user?.coverImage || '');
  const [avatarImage, setAvatarImage] = useState(user?.avatar || '');
  const [saving, setSaving] = useState(false);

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

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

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
    reader.onload = (ev) => { setCropImage(ev.target.result); setCropTarget('cover'); };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleCoverSave = async (dataUrl) => {
    setSaving(true);
    try {
      const res = await API.put('/profile/cover', { coverImage: dataUrl });
      if (res.data.success) {
        setCoverImage(dataUrl);
        updateUser({ coverImage: dataUrl });
        toast.success('Cover updated');
      }
    } catch { toast.error('Failed to save cover'); }
    finally { setSaving(false); setCropImage(null); }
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
    reader.onload = (ev) => { setCropImage(ev.target.result); setCropTarget('avatar'); };
    reader.readAsDataURL(file);
    e.target.value = '';
    setAvatarMenu(false);
  };

  const handleAvatarSave = async (dataUrl) => {
    setSaving(true);
    try {
      const res = await API.put('/profile/avatar', { avatar: dataUrl });
      if (res.data.success) {
        setAvatarImage(dataUrl);
        updateUser({ avatar: dataUrl });
        toast.success('Avatar updated');
      }
    } catch { toast.error('Failed to save avatar'); }
    finally { setSaving(false); setCropImage(null); }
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

  const handleWebcamCapture = () => setShowWebcam(true);

  const handleWebcamSave = async (dataUrl) => {
    setSaving(true);
    try {
      const res = await API.put('/profile/avatar', { avatar: dataUrl });
      if (res.data.success) {
        setAvatarImage(dataUrl);
        updateUser({ avatar: dataUrl });
        toast.success('Photo captured');
      }
    } catch { toast.error('Failed to save photo'); }
    finally { setSaving(false); }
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
    try {
      await API.put('/profile/interests', { interests: updated });
      updateUser({ interests: updated });
    } catch { toast.error('Failed to update interests'); }
  };

  const handlePrivacyChange = async (key, value) => {
    const updated = { ...privacy, [key]: value };
    setPrivacy(updated);
    try {
      await API.put('/profile/privacy', updated);
      updateUser({ privacy: updated });
    } catch { toast.error('Failed to update privacy'); }
  };

  const handleThemeChange = async (key) => {
    setProfileTheme(key);
    updateUser({ profileTheme: key });
    try { await API.put('/profile/theme', { profileTheme: key }); } catch {}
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

  const allTimeline = useMemo(() => {
    if (timeline.length > 0) return timeline;
    return INITIAL_ACTIVITIES;
  }, [timeline]);

  if (loading) {
    return (
      <div className="loading" style={{ minHeight: 400 }}>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <motion.div
      ref={pageRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      style={{ position: 'relative' }}
    >
      <SpotlightEffect containerRef={pageRef} />

      {/* Cover Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        style={{
          position: 'relative', height: 240, borderRadius: 'var(--radius-lg)',
          overflow: 'hidden', marginBottom: 80,
          background: coverImage
            ? `url(${coverImage}) center/cover no-repeat`
            : 'linear-gradient(135deg, var(--primary), var(--highlight), var(--support))',
          border: '1px solid var(--border)',
        }}
      >
        {!coverImage && <ParticleBackground />}
        {!coverImage && (
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(135deg, rgba(0,0,0,0.3), rgba(0,0,0,0.1))',
            backdropFilter: 'blur(1px)',
          }} />
        )}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 50%)',
          zIndex: 2,
        }} />
        <motion.button
          className="btn btn-ghost"
          style={{
            position: 'absolute', top: 12, right: 12, zIndex: 10,
            background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255,255,255,0.1)', color: 'white',
            borderRadius: 'var(--radius-md)', padding: '6px 12px',
            fontSize: 12, display: 'flex', alignItems: 'center', gap: 6,
          }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => setCoverMenu(!coverMenu)}
        >
          <FiCamera size={12} /> {coverImage ? 'Change Cover' : 'Add Cover'}
        </motion.button>

        <AnimatePresence>
          {coverMenu && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              style={{
                position: 'absolute', top: 48, right: 12, zIndex: 10,
                background: 'var(--surface-solid)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)', padding: 6,
                display: 'flex', flexDirection: 'column', gap: 4,
                minWidth: 160, boxShadow: 'var(--shadow-lg)',
              }}
              onClick={e => e.stopPropagation()}
            >
              <label className="btn btn-ghost btn-sm" style={{ cursor: 'pointer', justifyContent: 'flex-start', fontSize: 12 }}>
                <FiUpload size={12} /> Upload Image
                <input type="file" accept="image/*" hidden onChange={handleCoverUpload} />
              </label>
              {coverImage && (
                <>
                  <motion.button className="btn btn-ghost btn-sm" style={{ justifyContent: 'flex-start', fontSize: 12, color: 'var(--danger)' }}
                    whileHover={{ x: 2 }} onClick={handleCoverRemove}>
                    <FiTrash2 size={12} /> Remove Cover
                  </motion.button>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Avatar */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1, type: 'spring', stiffness: 200, damping: 16 }}
        style={{
          position: 'absolute', top: 160, left: 32, zIndex: 5,
          width: 120, height: 120, borderRadius: '50%',
          border: '4px solid var(--surface-solid)',
          overflow: 'hidden', cursor: 'pointer',
          boxShadow: 'var(--shadow-lg)',
        }}
        onMouseEnter={() => setAvatarMenu(true)}
        onMouseLeave={() => setAvatarMenu(false)}
      >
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
        <AnimatePresence>
          {avatarMenu && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                position: 'absolute', inset: 0,
                background: 'rgba(0,0,0,0.55)',
                backdropFilter: 'blur(4px)',
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                gap: 2, color: 'white', fontSize: 10, fontWeight: 500,
              }}
            >
              <FiCamera size={20} />
              <span>Change Photo</span>
              <div style={{
                position: 'absolute', bottom: '100%', right: -80, marginBottom: 4,
                background: 'var(--surface-solid)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)', padding: 6, minWidth: 160,
                display: 'flex', flexDirection: 'column', gap: 4,
                boxShadow: 'var(--shadow-lg)',
              }}
                onMouseEnter={() => setAvatarMenu(true)}
                onMouseLeave={() => setAvatarMenu(false)}
                onClick={e => e.stopPropagation()}
              >
                <label className="btn btn-ghost btn-sm" style={{ cursor: 'pointer', justifyContent: 'flex-start', fontSize: 12 }}>
                  <FiUpload size={12} /> Upload Photo
                  <input type="file" accept="image/*" hidden onChange={handleAvatarUpload} />
                </label>
                <motion.button className="btn btn-ghost btn-sm" style={{ justifyContent: 'flex-start', fontSize: 12 }}
                  whileHover={{ x: 2 }} onClick={handleWebcamCapture}>
                  <FiCamera size={12} /> Take Photo
                </motion.button>
                {avatarImage && (
                  <motion.button className="btn btn-ghost btn-sm" style={{ justifyContent: 'flex-start', fontSize: 12, color: 'var(--danger)' }}
                    whileHover={{ x: 2 }} onClick={handleAvatarRemove}>
                    <FiTrash2 size={12} /> Remove Photo
                  </motion.button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Main Content */}
      <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))' }}>

        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* User Info */}
          <SectionCard delay={0.15}>
            <div style={{ marginBottom: 16, marginTop: 4 }}>
              <h2 style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.2 }}>{user?.name}</h2>
              {bio && !bioEditing && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  style={{ fontSize: 12.5, color: 'var(--text-secondary)', fontStyle: 'italic', marginTop: 2 }}>
                  &ldquo;{bio}&rdquo;
                </motion.p>
              )}
              <span className="badge" style={{ marginTop: 6, background: 'var(--primary-bg)', color: 'var(--primary)', fontSize: 10.5 }}>
                <FiShield size={11} /> {user?.role}
              </span>
            </div>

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

          {/* Academic Card */}
          <SectionCard title="Academic Info" icon={<FiBookOpen size={16} />} delay={0.2}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {[
                { label: 'Branch', value: user?.branch || '—', icon: '🎓' },
                { label: 'Year', value: user?.year || '—', icon: '📚' },
                { label: 'Section', value: user?.section || '—', icon: '🏫' },
                { label: 'Roll Number', value: user?.rollNumber || '—', icon: '🆔' },
              ].map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.25 + i * 0.04, type: 'spring', stiffness: 180, damping: 18 }}
                  whileHover={{ y: -2, boxShadow: 'var(--shadow-sm)' }}
                  style={{
                    padding: '12px', borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-tertiary)', border: '1px solid var(--border)',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: 20, marginBottom: 4 }}>{item.icon}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-tertiary)', fontWeight: 500 }}>{item.label}</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginTop: 1 }}>{item.value}</div>
                </motion.div>
              ))}
            </div>
          </SectionCard>

          {/* Mini Bio */}
          <SectionCard title="Bio" icon={<FiEdit2 size={16} />} delay={0.25}>
            {bioEditing ? (
              <div>
                <textarea
                  className="form-control"
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  maxLength={150}
                  rows={3}
                  placeholder="Write a short bio..."
                  style={{ marginBottom: 8, resize: 'vertical' }}
                />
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
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', fontStyle: 'italic', lineHeight: 1.6 }}>
                    &ldquo;{bio}&rdquo;
                  </p>
                ) : (
                  <p style={{ fontSize: 13, color: 'var(--text-tertiary)' }}>
                    Click to add a bio... <FiEdit2 size={12} style={{ marginLeft: 4 }} />
                  </p>
                )}
              </div>
            )}
          </SectionCard>

          {/* Interests */}
          <SectionCard title="Interests" icon={<FiStar size={16} />} delay={0.3}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {INTEREST_OPTIONS.map((tag, i) => (
                <motion.button
                  key={tag}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.35 + i * 0.02, type: 'spring', stiffness: 200 }}
                  whileHover={{ scale: 1.08, y: -1 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => toggleInterest(tag)}
                  className={`chip ${interests.includes(tag) ? 'active' : ''}`}
                  style={{
                    padding: '6px 14px', fontSize: 11.5, fontWeight: 500,
                    background: interests.includes(tag) ? 'var(--primary)' : 'var(--bg-tertiary)',
                    color: interests.includes(tag) ? 'white' : 'var(--text-secondary)',
                    border: `1px solid ${interests.includes(tag) ? 'transparent' : 'var(--border)'}`,
                    cursor: 'pointer', borderRadius: 'var(--radius-full)',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {interests.includes(tag) ? <FiCheck size={10} style={{ marginRight: 4 }} /> : <FiPlus size={10} style={{ marginRight: 4 }} />}
                  {tag}
                </motion.button>
              ))}
            </div>
            {interests.length > 0 && (
              <p style={{ fontSize: 10.5, color: 'var(--text-tertiary)', marginTop: 8 }}>{interests.length} interest{interests.length !== 1 ? 's' : ''} selected</p>
            )}
          </SectionCard>

          {/* Privacy Controls */}
          <SectionCard title="Privacy" icon={<FiLock size={16} />} delay={0.35}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { key: 'hideEmail', label: 'Hide Email', desc: 'Keep your email private' },
                { key: 'hideAttendance', label: 'Hide Attendance', desc: 'Don\'t show attendance stats' },
                { key: 'hideAvatar', label: 'Hide Avatar', desc: 'Show initials instead' },
                { key: 'hideAchievements', label: 'Hide Achievements', desc: 'Keep badges private' },
              ].map((item, i) => (
                <motion.div
                  key={item.key}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.04 }}
                  className="flex-between"
                  style={{ padding: '8px 12px', borderRadius: 'var(--radius-md)', background: 'var(--bg-tertiary)' }}
                >
                  <div>
                    <span style={{ fontSize: 13, fontWeight: 500 }}>{item.label}</span>
                    <p style={{ fontSize: 10.5, color: 'var(--text-tertiary)', marginTop: 1 }}>{item.desc}</p>
                  </div>
                  <GlassInput type="checkbox" label="" checked={privacy[item.key] || false} onChange={() => handlePrivacyChange(item.key, !privacy[item.key])} />
                </motion.div>
              ))}
            </div>
          </SectionCard>
        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Profile Completion */}
          <SectionCard title="Profile Completion" icon={<FiTarget size={16} />} delay={0.15}>
            <div style={{ marginBottom: 12 }}>
              <div className="flex-between" style={{ marginBottom: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{completionPercent}%</span>
                {completionPercent === 100 && (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ fontSize: 11, color: 'var(--success)', fontWeight: 600 }}>
                    Complete! 🎉
                  </motion.span>
                )}
              </div>
              <div style={{ height: 6, background: 'var(--bg-tertiary)', borderRadius: 3, overflow: 'hidden' }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${completionPercent}%` }}
                  transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
                  style={{ height: '100%', borderRadius: 3, background: 'linear-gradient(90deg, var(--primary), var(--highlight))' }}
                />
              </div>
            </div>
            {missingItems.length > 0 && (
              <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>
                Missing: {missingItems.join(', ')}
              </div>
            )}
            {completionPercent >= 80 && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                style={{ marginTop: 8, padding: '8px 12px', borderRadius: 'var(--radius-md)', background: 'var(--success-bg)', fontSize: 12, color: 'var(--success)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
                <FiAward size={14} /> Profile Power User Badge Unlocked!
              </motion.div>
            )}
          </SectionCard>

          {/* Personal Stats */}
          <SectionCard title="Statistics" icon={<FiTrendingUp size={16} />} delay={0.2}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <StatItem label="Tasks Completed" value={stats?.completedTasks || 0} icon={<FiCheck size={16} />} delay={0.25} />
              <StatItem label="Attendance" value={stats?.attendancePct || 0} suffix="%" icon={<FiTarget size={16} />} delay={0.28} />
              <StatItem label="Study Streak" value={stats?.studyStreak || 0} suffix=" days" icon={<FiHeart size={16} />} delay={0.31} />
              <StatItem label="Productivity" value={stats?.productivityScore || 0} suffix="" icon={<FiStar size={16} />} delay={0.34} />
              <StatItem label="Study Sessions" value={stats?.totalStudySessions || 0} icon={<FiBookOpen size={16} />} delay={0.37} />
              <StatItem label="Subjects" value={stats?.subjectsTracked || 0} icon={<FiGrid size={16} />} delay={0.4} />
              <StatItem label="Hours Focused" value={stats?.totalHoursFocused || 0} icon={<FiClock size={16} />} delay={0.43} />
              <StatItem label="Weekly Rank" value={stats?.weeklyRank || 1} suffix="" icon={<FiAward size={16} />} delay={0.46} />
            </div>
          </SectionCard>

          {/* Achievements */}
          <SectionCard title="Achievements" icon={<FiAward size={16} />} delay={0.25}>
            {achievements.length > 0 && !privacy?.hideAchievements ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: 8 }}>
                {achievements.map((badge, i) => (
                  <BadgeCard key={badge._id} badge={badge} delay={0.3 + i * 0.03} />
                ))}
              </div>
            ) : (
              <div className="empty-state" style={{ padding: '20px 0' }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>🏆</div>
                <p style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
                  {privacy?.hideAchievements ? 'Achievements are hidden' : 'No achievements yet'}
                </p>
              </div>
            )}
          </SectionCard>

          {/* Performance Graph */}
          <SectionCard title="Performance" icon={<FiTrendingUp size={16} />} delay={0.3}>
            <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
              {['week', 'month', 'semester', 'year'].map(r => (
                <motion.button
                  key={r}
                  className={`btn btn-${perfRange === r ? 'primary' : 'ghost'} btn-xs`}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setPerfRange(r)}
                  style={{ textTransform: 'capitalize' }}
                >
                  {r === 'semester' ? 'Semester' : r}
                </motion.button>
              ))}
            </div>
            <ResponsiveContainer width="100%" height={200}>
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
                <Tooltip
                  contentStyle={{ background: 'var(--surface-solid)', border: '1px solid var(--border)', borderRadius: 10, boxShadow: 'var(--shadow-md)' }}
                  labelStyle={{ fontSize: 12 }}
                  labelFormatter={v => v || ''}
                />
                <Area type="monotone" dataKey="tasksCompleted" stroke="var(--primary)" fill="url(#perfGrad)" strokeWidth={2} dot={false} />
                <Area type="monotone" dataKey="tasksCreated" stroke="var(--highlight)" fill="none" strokeWidth={1.5} strokeDasharray="4 4" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </SectionCard>

          {/* Timeline */}
          <SectionCard title="Activity Timeline" icon={<FiClock size={16} />} delay={0.35}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {allTimeline.map((item, i) => (
                <motion.div
                  key={item._id || i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.03, type: 'spring', stiffness: 200, damping: 22 }}
                  className="timeline-item"
                  style={{ borderLeft: '2px solid var(--border)', paddingLeft: 16, paddingBottom: i < allTimeline.length - 1 ? 14 : 0, position: 'relative' }}
                >
                  <div style={{
                    position: 'absolute', left: -5, top: 2,
                    width: 8, height: 8, borderRadius: '50%',
                    background: item.type === 'achievement' ? 'var(--warning)' : 'var(--primary)',
                  }} />
                  <div className="flex-between" style={{ gap: 8 }}>
                    <div>
                      <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>
                        {item.icon || '•'} {item.description}
                      </span>
                      <div style={{ fontSize: 10.5, color: 'var(--text-tertiary)', marginTop: 1 }}>
                        {item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </SectionCard>

          {/* Profile Themes */}
          <SectionCard title="Profile Theme" icon={<FiRefreshCw size={16} />} delay={0.4}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 8 }}>
              {THEME_CARDS.map((t, i) => (
                <motion.button
                  key={t.key}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45 + i * 0.04, type: 'spring', stiffness: 180 }}
                  whileHover={{ scale: 1.04, y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => handleThemeChange(t.key)}
                  style={{
                    padding: '10px', borderRadius: 'var(--radius-md)',
                    background: `linear-gradient(135deg, ${t.colors[0]}, ${t.colors[1]})`,
                    border: activeTheme === t.key ? '2px solid var(--primary)' : '2px solid var(--border)',
                    cursor: 'pointer', textAlign: 'center',
                    position: 'relative', overflow: 'hidden',
                  }}
                >
                  {activeTheme === t.key && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      style={{
                        position: 'absolute', top: 4, right: 4,
                        width: 16, height: 16, borderRadius: '50%',
                        background: 'var(--primary)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}
                    >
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

      {/* Modals */}
      <AnimatePresence>
        {showWebcam && <WebcamModal onCapture={handleWebcamSave} onClose={() => setShowWebcam(false)} />}
      </AnimatePresence>

      <AnimatePresence>
        {cropImage && (
          <ImageCropperModal
            image={cropImage}
            onSave={cropTarget === 'cover' ? handleCoverSave : handleAvatarSave}
            onClose={() => { setCropImage(null); setCropTarget(null); }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
