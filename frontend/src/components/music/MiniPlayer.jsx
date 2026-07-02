import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiPlay, FiPause, FiSkipForward, FiSkipBack, FiVolume2, FiVolumeX,
  FiRepeat, FiShuffle, FiChevronDown, FiMusic, FiChevronUp,
} from 'react-icons/fi';
import { useMusic } from '../../context/MusicContext';

const DOCK_MARGIN = 24;

const dockPosition = (dock) => {
  switch (dock) {
    case 'right': return { right: DOCK_MARGIN, bottom: DOCK_MARGIN };
    case 'bottom': return { left: '50%', bottom: DOCK_MARGIN, transform: 'translateX(-50%)' };
    default: return { left: DOCK_MARGIN, bottom: DOCK_MARGIN };
  }
};

export default function MiniPlayer() {
  const {
    currentTrack, playing, volume, muted, shuffle, loop,
    minimized, setMinimized, dock, setDock,
    togglePlay, next, prev, toggleShuffle, toggleLoop, setVolume, toggleMute,
  } = useMusic();

  const [showVolume, setShowVolume] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const dragRef = useRef({ startX: 0, startY: 0, startDock: 'left' });
  const [hover, setHover] = useState(false);

  const handlePointerDown = (e) => {
    const ev = e;
    dragRef.current = { startX: ev.clientX, startY: ev.clientY, startDock: dock };
    setDragging(true);
    const handleMove = (me) => {
      const dx = me.clientX - dragRef.current.startX;
      const dy = me.clientY - dragRef.current.startY;
      setPos({ x: dx, y: dy });
      if (Math.abs(dx) > 40) {
        setDock(dx > 0 ? 'right' : 'left');
      }
      if (Math.abs(dy) > 40 && Math.abs(dx) < 20) {
        setDock('bottom');
      }
    };
    const handleUp = () => {
      setDragging(false);
      setPos({ x: 0, y: 0 });
      document.removeEventListener('pointermove', handleMove);
      document.removeEventListener('pointerup', handleUp);
    };
    document.addEventListener('pointermove', handleMove);
    document.addEventListener('pointerup', handleUp);
  };

  return (
    <motion.div
      drag
      dragMomentum={false}
      onDragStart={() => setDragging(true)}
      onDragEnd={() => setDragging(false)}
      layout
      initial={false}
      animate={{
        height: minimized ? 48 : 64,
        width: minimized ? 48 : 340,
        borderRadius: minimized ? '50%' : 18,
        opacity: 1,
      }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => { setHover(false); setShowVolume(false); }}
      style={{
        position: 'fixed', zIndex: 2000,
        cursor: dragging ? 'grabbing' : minimized ? 'pointer' : 'default',
        background: 'var(--glass-bg)', backdropFilter: 'blur(28px) saturate(180%)',
        border: `1px solid ${hover ? 'var(--glass-border)' : 'rgba(255,255,255,0.04)'}`,
        boxShadow: dragging
          ? '0 20px 80px rgba(0,0,0,0.7)'
          : '0 8px 32px rgba(0,0,0,0.4)',
        display: 'flex', alignItems: 'center',
        padding: minimized ? 0 : '0 10px',
        overflow: 'hidden',
        userSelect: 'none',
        touchAction: 'none',
        ...dockPosition(dock),
        ...(dragging ? { left: dockPosition(dock).left ? `calc(${dockPosition(dock).left} + ${pos.x}px)` : undefined } : {}),
      }}
    >
      {minimized ? (
        <motion.div
          onPointerDown={handlePointerDown}
          onClick={() => setMinimized(false)}
          whileHover={{ scale: 1.05 }}
          style={{
            width: 48, height: 48, borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: currentTrack
              ? 'linear-gradient(135deg, var(--primary), var(--highlight))'
              : 'var(--bg-tertiary)',
            color: '#fff', fontSize: 18, cursor: 'pointer',
            position: 'relative',
          }}
        >
          <motion.div
            animate={playing ? { scale: [1, 1.15, 1] } : { scale: 1 }}
            transition={playing ? { duration: 2, repeat: Infinity, ease: 'easeInOut' } : {}}
          >
            <FiMusic />
          </motion.div>
          {playing && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              style={{
                position: 'absolute', bottom: 2, right: 2, width: 10, height: 10,
                borderRadius: '50%', background: 'var(--success)',
                boxShadow: '0 0 12px var(--success)',
              }}
            />
          )}
        </motion.div>
      ) : (
        <>
          {/* Drag handle */}
          <div
            onPointerDown={handlePointerDown}
            style={{
              width: 3, height: 32, borderRadius: 2,
              background: 'rgba(255,255,255,0.08)', marginRight: 8,
              cursor: dragging ? 'grabbing' : 'grab', flexShrink: 0,
            }}
          />

          {/* Album art */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            style={{
              width: 38, height: 38, borderRadius: 10,
              background: currentTrack
                ? 'linear-gradient(135deg, var(--primary), var(--highlight))'
                : 'var(--bg-tertiary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontSize: 17, flexShrink: 0,
              cursor: 'pointer',
            }}
            onClick={togglePlay}
          >
            <AnimatePresence mode="wait">
              {playing
                ? <motion.div key="playing" initial={{ scale: 0 }} animate={{ scale: 1 }}><FiPause size={11} /></motion.div>
                : <motion.div key="paused" initial={{ scale: 0 }} animate={{ scale: 1 }}><FiPlay size={11} style={{ marginLeft: 1 }} /></motion.div>
              }
            </AnimatePresence>
          </motion.div>

          {/* Track info */}
          <div style={{ flex: 1, minWidth: 0, margin: '0 8px' }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={currentTrack?.id || 'empty'}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.15 }}
              >
                {currentTrack ? (
                  <>
                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {currentTrack.title}
                    </div>
                    <div style={{ fontSize: 9.5, color: 'var(--text-tertiary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {currentTrack.artist}
                    </div>
                  </>
                ) : (
                  <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>No track selected</div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <MiniBtn onClick={toggleShuffle} active={shuffle}><FiShuffle size={10} /></MiniBtn>
            <MiniBtn onClick={prev}><FiSkipBack size={11} /></MiniBtn>
            <MiniBtn onClick={togglePlay} primary>
              {playing ? <FiPause size={10} /> : <FiPlay size={10} style={{ marginLeft: 1 }} />}
            </MiniBtn>
            <MiniBtn onClick={next}><FiSkipForward size={11} /></MiniBtn>
            <MiniBtn onClick={toggleLoop} active={loop}><FiRepeat size={10} /></MiniBtn>

            {/* Volume */}
            <div style={{ position: 'relative' }}
              onMouseEnter={() => setShowVolume(true)}
              onMouseLeave={() => setShowVolume(false)}
            >
              <MiniBtn onClick={toggleMute}>
                {muted || volume === 0 ? <FiVolumeX size={10} /> : <FiVolume2 size={10} />}
              </MiniBtn>
              <AnimatePresence>
                {showVolume && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    style={{
                      position: 'absolute', bottom: '100%', left: '50%',
                      transform: 'translateX(-50%)', marginBottom: 6,
                      padding: '6px 8px', borderRadius: 8,
                      background: 'var(--glass-bg)', backdropFilter: 'blur(16px)',
                      border: '1px solid var(--glass-border)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <input
                      type="range" min={0} max={1} step={0.05}
                      value={muted ? 0 : volume}
                      onChange={(e) => setVolume(Number(e.target.value))}
                      style={{ width: 72, accentColor: 'var(--primary)', height: 3, verticalAlign: 'middle' }}
                      aria-label="Volume"
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Minimize */}
            <MiniBtn onClick={() => setMinimized(true)}>
              <FiChevronDown size={10} />
            </MiniBtn>
          </div>
        </>
      )}
    </motion.div>
  );
}

function MiniBtn({ children, onClick, primary, active }) {
  return (
    <motion.button
      whileTap={{ scale: 0.8 }}
      onClick={(e) => { e.stopPropagation(); onClick?.(); }}
      style={{
        width: 24, height: 24, borderRadius: 6,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: primary ? 'var(--primary)' : 'transparent',
        border: 'none',
        color: primary ? '#fff' : active ? 'var(--primary)' : 'var(--text-tertiary)',
        cursor: 'pointer', flexShrink: 0,
        transition: 'color 0.15s',
        fontSize: 0,
      }}
    >
      {children}
    </motion.button>
  );
}
