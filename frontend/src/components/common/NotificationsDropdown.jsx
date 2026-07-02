import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiBell, FiExternalLink } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { useOverlay } from '../../context/OverlayContext';
import API from '../../services/api';
import FloatingPanel from '../common/FloatingPanel';

const ID = 'notifications';

export default function NotificationsDropdown() {
  const navigate = useNavigate();
  const { isOpen, requestOpen, requestClose } = useOverlay();
  const open = isOpen(ID);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const btnRef = useRef(null);

  const fetch = () => {
    API.get('/notifications?unreadOnly=false').then(res => {
      setNotifications(res.data.data || []);
      setUnreadCount(res.data.unreadCount || 0);
    }).catch(() => {});
  };

  useEffect(() => { fetch(); const t = setInterval(fetch, 30000); return () => clearInterval(t); }, []);

  const handleMarkRead = async (id) => {
    await API.patch(`/notifications/${id}/read`);
    setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const handleMarkAllRead = async () => {
    await API.patch('/notifications/read-all');
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  const handleClick = (notif) => {
    if (!notif.read) handleMarkRead(notif._id);
    if (notif.actionUrl) navigate(notif.actionUrl);
    requestClose();
  };

  return (
    <>
      <motion.button
        ref={btnRef}
        whileHover={{ scale: 1.12 }} whileTap={{ scale: 0.9 }}
        onClick={() => { requestOpen(ID); if (!open) fetch(); }}
        style={{
          width: 30, height: 30, borderRadius: 8,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'transparent', border: 'none',
          color: 'rgba(255,255,255,0.3)', cursor: 'pointer', flexShrink: 0,
          position: 'relative',
        }}
        aria-label="Notifications"
      >
        <FiBell size={14} />
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute', top: 5, right: 5,
            width: 7, height: 7, borderRadius: '50%',
            background: 'var(--danger)',
          }} />
        )}
      </motion.button>

      <FloatingPanel open={open} onClose={requestClose} anchorRef={btnRef} width={360}>
        <div className="flex-between" style={{ padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.9)' }}>Notifications</span>
          {unreadCount > 0 && (
            <motion.button
              className="btn btn-ghost btn-xs"
              whileTap={{ scale: 0.95 }}
              onClick={handleMarkAllRead}
              style={{ color: 'rgba(255,255,255,0.4)', fontSize: 10.5 }}
            >
              Mark all read
            </motion.button>
          )}
        </div>

        <div style={{ maxHeight: 360, overflowY: 'auto' }}>
          {notifications.length === 0 ? (
            <div style={{ padding: '32px 20px', textAlign: 'center' }}>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', marginBottom: 6 }}>You're all caught up.</div>
              <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.2)' }}>No notifications yet.</div>
            </div>
          ) : (
            notifications.map((n, i) => (
              <motion.div
                key={n._id}
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.02 }}
                onClick={() => handleClick(n)}
                style={{
                  padding: '11px 16px', cursor: 'pointer', display: 'flex', gap: 10, alignItems: 'flex-start',
                  borderBottom: '1px solid rgba(255,255,255,0.04)',
                  transition: 'background 0.15s',
                  background: !n.read ? 'rgba(var(--primary-rgb), 0.06)' : 'transparent',
                }}
                whileHover={{ background: 'rgba(255,255,255,0.03)' }}
              >
                <div style={{
                  width: 28, height: 28, borderRadius: 10, background: 'rgba(255,255,255,0.04)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 13,
                }}>
                  {n.type === 'task_assigned' ? '📋' : n.type === 'solution_published' ? '📄' : n.type === 'solution_updated' ? '🔄' : n.type === 'grade_released' ? '📊' : '🔔'}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.8)', marginBottom: 2 }}>{n.title}</div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)', lineHeight: 1.5 }}>{n.message}</div>
                  <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)', marginTop: 4 }}>
                    {new Date(n.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                {n.actionUrl && <FiExternalLink size={12} style={{ color: 'rgba(255,255,255,0.2)', flexShrink: 0, marginTop: 3 }} />}
              </motion.div>
            ))
          )}
        </div>
      </FloatingPanel>
    </>
  );
}
