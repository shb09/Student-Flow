import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMusic, FiPlus, FiX } from 'react-icons/fi';
import { useOverlay } from '../../context/OverlayContext';
import FloatingPanel from '../common/FloatingPanel';

const ID = 'music';

const QUICK_LAUNCH = [
  { name: 'Lo-fi Beats', url: 'https://www.youtube.com/watch?v=jfKfPfyJRdk', icon: '🎵' },
  { name: 'Deep Focus', url: 'https://www.youtube.com/watch?v=5qap5aO4i9A', icon: '🎧' },
  { name: 'Jazz for Study', url: 'https://www.youtube.com/watch?v=DWba6tLSJno', icon: '🎷' },
  { name: 'Nature Sounds', url: 'https://www.youtube.com/watch?v=eKFTSSKCzWA', icon: '🌿' },
];

export default function MusicWidget() {
  const { isOpen, requestOpen, requestClose } = useOverlay();
  const open = isOpen(ID);
  const [playlists, setPlaylists] = useState(() => {
    const saved = localStorage.getItem('sf-playlists');
    return saved ? JSON.parse(saved) : [];
  });
  const [showAdd, setShowAdd] = useState(false);
  const [newUrl, setNewUrl] = useState('');
  const [newName, setNewName] = useState('');
  const btnRef = useRef(null);

  const savePlaylist = () => {
    if (!newUrl.trim() || !newName.trim()) return;
    const updated = [...playlists, { name: newName, url: newUrl, icon: '🎵' }];
    setPlaylists(updated);
    localStorage.setItem('sf-playlists', JSON.stringify(updated));
    setNewName(''); setNewUrl(''); setShowAdd(false);
  };

  const removePlaylist = (i) => {
    const updated = playlists.filter((_, idx) => idx !== i);
    setPlaylists(updated);
    localStorage.setItem('sf-playlists', JSON.stringify(updated));
  };

  const allItems = [...QUICK_LAUNCH, ...playlists];

  return (
    <>
      <motion.button
        ref={btnRef}
        whileHover={{ scale: 1.12 }} whileTap={{ scale: 0.9 }}
        onClick={() => requestOpen(ID)}
        style={{
          width: 30, height: 30, borderRadius: 8,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'transparent', border: 'none',
          color: 'rgba(255,255,255,0.3)', cursor: 'pointer', flexShrink: 0,
        }}
        aria-label="Focus Music"
      >
        <FiMusic size={14} />
      </motion.button>

      <FloatingPanel open={open} onClose={requestClose} anchorRef={btnRef} width={300}>
        <div style={{ padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex-between">
            <span style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.9)' }}>🎵 Focus Music</span>
            <motion.button
              className="btn btn-ghost btn-xs"
              whileTap={{ scale: 0.9 }}
              onClick={() => setShowAdd(!showAdd)}
              style={{ color: 'rgba(255,255,255,0.4)' }}
            >
              <FiPlus size={12} /> Add
            </motion.button>
          </div>

          <AnimatePresence>
            {showAdd && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                style={{ overflow: 'hidden' }}
              >
                <div style={{ padding: '10px 0', display: 'grid', gap: 6 }}>
                  <input
                    className="form-control"
                    style={{ fontSize: 11, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}
                    placeholder="Playlist name"
                    value={newName}
                    onChange={e => setNewName(e.target.value)}
                  />
                  <input
                    className="form-control"
                    style={{ fontSize: 11, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}
                    placeholder="YouTube URL"
                    value={newUrl}
                    onChange={e => setNewUrl(e.target.value)}
                  />
                  <motion.button
                    className="btn btn-primary btn-xs"
                    whileTap={{ scale: 0.95 }}
                    onClick={savePlaylist}
                    style={{ width: '100%' }}
                  >
                    Save
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div style={{ maxHeight: 320, overflowY: 'auto', padding: 6 }}>
          {allItems.length === 0 ? (
            <div style={{ padding: '20px 14px', textAlign: 'center', fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>
              No playlists yet
            </div>
          ) : (
            allItems.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                className="flex-between"
                style={{ padding: '8px 10px', borderRadius: 12, cursor: 'pointer' }}
                whileHover={{ background: 'rgba(255,255,255,0.04)' }}
              >
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10, flex: 1,
                    color: 'rgba(255,255,255,0.7)', textDecoration: 'none',
                  }}
                >
                  <span style={{ fontSize: 16 }}>{item.icon}</span>
                  <div>
                    <div style={{ fontSize: 12.5, fontWeight: 500 }}>{item.name}</div>
                    <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)' }}>YouTube ↗</div>
                  </div>
                </a>
                {i >= QUICK_LAUNCH.length && (
                  <motion.button
                    className="btn btn-ghost btn-xs"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => removePlaylist(i - QUICK_LAUNCH.length)}
                    style={{ color: 'rgba(255,255,255,0.3)' }}
                  >
                    <FiX size={11} />
                  </motion.button>
                )}
              </motion.div>
            ))
          )}
        </div>
      </FloatingPanel>
    </>
  );
}
