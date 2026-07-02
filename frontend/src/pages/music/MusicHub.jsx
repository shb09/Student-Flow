import { motion } from 'framer-motion';
import { FiHeadphones, FiVolume2, FiVolumeX } from 'react-icons/fi';
import GlassInput from '../../components/ui/GlassInput';
import { useYoutubePlayer } from '../../context/YoutubePlayerContext';

export default function MusicHub() {
  const { currentTrack, isPlaying, volume, TRACKS, play, stop, togglePlay, changeVolume } = useYoutubePlayer();

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 'var(--heading)', fontWeight: 700, letterSpacing: '-0.02em' }}>
          <FiHeadphones size={24} style={{ marginRight: 8 }} /> Music Hub
        </h1>
        <p className="text-muted" style={{ fontSize: 13, marginTop: 2 }}>
          Focus music plays silently in the background across all pages
        </p>
      </div>

      <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
        <motion.div className="card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h3 style={{ fontSize: 'var(--card-title)', fontWeight: 600, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
            🎵 Focus Tracks
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {TRACKS.map((track) => {
              const isActive = currentTrack?.id === track.id;
              return (
                <motion.div
                  key={track.id}
                  whileHover={{ y: -2, boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}
                  style={{
                    padding: '14px 16px', borderRadius: 'var(--radius-lg)',
                    background: isActive ? 'var(--primary-bg)' : 'var(--surface)',
                    border: `1px solid ${isActive ? 'var(--primary)' : 'var(--border)'}`,
                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 14,
                    transition: 'all 0.2s',
                  }}
                  onClick={() => isActive ? stop() : play(track.id)}
                >
                  <div style={{
                    width: 44, height: 44, borderRadius: 12,
                    background: isActive ? 'var(--primary)' : 'var(--bg-tertiary)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 20, flexShrink: 0,
                    color: isActive ? '#fff' : 'inherit',
                  }}>
                    {track.icon || '🎧'}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{track.title}</div>
                  </div>

                  <motion.div
                    whileTap={{ scale: 0.9 }}
                    style={{
                      width: 36, height: 36, borderRadius: '50%',
                      background: isActive ? 'var(--primary)' : 'var(--bg-tertiary)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: isActive ? '#fff' : 'var(--text-tertiary)',
                      fontSize: 14, cursor: 'pointer', flexShrink: 0,
                    }}
                  >
                    {isActive && isPlaying ? '⏹' : isActive ? '▶' : '▶'}
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        <motion.div
          className="card"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <h3 style={{ fontSize: 'var(--card-title)', fontWeight: 600, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
            ▶️ Now Playing
          </h3>

          {currentTrack && isPlaying ? (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{ fontSize: 56, marginBottom: 12 }}>🎵</div>
              <div style={{ fontSize: 15, fontWeight: 600 }}>{currentTrack.title}</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>Playing in background</div>

              <div style={{
                marginTop: 16, padding: '12px', borderRadius: 12,
                background: 'var(--surface)', border: '1px solid var(--border)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)' }}>Volume</span>
                  <span onClick={() => changeVolume(volume === 0 ? 0.3 : 0)} style={{ cursor: 'pointer', color: 'var(--text-tertiary)' }}>
                    {volume === 0 ? <FiVolumeX size={14} /> : <FiVolume2 size={14} />}
                  </span>
                  <GlassInput type="range" min={0} max={1} step={0.05} value={volume}
                    onChange={(e) => changeVolume(Number(e.target.value))} />
                </div>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  className="btn btn-ghost btn-sm"
                  style={{ width: '100%' }}
                  onClick={stop}
                >
                  Stop Music
                </motion.button>
              </div>
            </div>
          ) : (
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              minHeight: 200, color: 'var(--text-tertiary)',
            }}>
              <span style={{ fontSize: 48, marginBottom: 12 }}>🎵</span>
              <p style={{ fontSize: 13 }}>Select a track — plays across all pages</p>
              <p style={{ fontSize: 11, marginTop: 4, opacity: 0.6 }}>No floating player needed</p>
            </div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
