import { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react';

const TRACKS = [
  { id: 'lofi', title: 'Lo-Fi Beats', videoId: 'jfKfPfyJRdk' },
  { id: 'coding', title: 'Coding Music', videoId: 'jfKfPfyJRdk' },
  { id: 'classical', title: 'Classical', videoId: 'jfKfPfyJRdk' },
];

const YoutubePlayerContext = createContext(null);

export function YoutubePlayerProvider({ children }) {
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.3);
  const [showMiniPlayer, setShowMiniPlayer] = useState(false);
  const iframeRef = useRef(null);

  const play = useCallback((trackId) => {
    const track = TRACKS.find(t => t.id === trackId);
    if (!track) return;
    setCurrentTrack(track);
    setIsPlaying(true);
    setShowMiniPlayer(true);
    // Set a timeout to allow iframe to load, then update src
    setTimeout(() => {
      if (iframeRef.current) {
        iframeRef.current.src = `https://www.youtube.com/embed/${track.videoId}?autoplay=1&enablejsapi=1&controls=0&showinfo=0&modestbranding=1&loop=1&playlist=${track.videoId}`;
      }
    }, 100);
  }, []);

  const stop = useCallback(() => {
    setIsPlaying(false);
    setShowMiniPlayer(false);
    if (iframeRef.current) {
      iframeRef.current.src = '';
    }
  }, []);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      setIsPlaying(false);
      if (iframeRef.current) iframeRef.current.src = '';
    } else if (currentTrack) {
      setIsPlaying(true);
      if (iframeRef.current) {
        iframeRef.current.src = `https://www.youtube.com/embed/${currentTrack.videoId}?autoplay=1&enablejsapi=1&controls=0&showinfo=0&modestbranding=1&loop=1&playlist=${currentTrack.videoId}`;
      }
    }
  }, [isPlaying, currentTrack]);

  const changeVolume = useCallback((v) => {
    setVolume(v);
  }, []);

  return (
    <YoutubePlayerContext.Provider value={{
      currentTrack, isPlaying, volume, showMiniPlayer, TRACKS,
      play, stop, togglePlay, changeVolume, setShowMiniPlayer,
    }}>
      {children}
      {/* Hidden persistent player */}
      <iframe
        ref={iframeRef}
        title="bg-music"
        style={{
          position: 'fixed', bottom: -9999, left: -9999,
          width: 1, height: 1, opacity: 0, pointerEvents: 'none',
        }}
        allow="autoplay"
      />
      {/* Mini player indicator */}
      {showMiniPlayer && currentTrack && (
        <div style={{
          position: 'fixed', bottom: 80, right: 20, zIndex: 9999,
          padding: '10px 16px', borderRadius: 14,
          background: 'var(--glass-bg)', backdropFilter: 'blur(22px) saturate(180%)',
          border: '1px solid var(--glass-border)',
          boxShadow: 'var(--glass-shadow)',
          display: 'flex', alignItems: 'center', gap: 10,
          fontSize: 12, fontWeight: 600,
          cursor: 'pointer',
        }} onClick={togglePlay}>
          <span>{isPlaying ? '🔊' : '🔇'}</span>
          <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{currentTrack.title}</span>
          <span style={{ fontSize: 9, color: 'var(--text-tertiary)', cursor: 'pointer' }} onClick={(e) => { e.stopPropagation(); stop(); }}>✕</span>
        </div>
      )}
    </YoutubePlayerContext.Provider>
  );
}

export function useYoutubePlayer() {
  const ctx = useContext(YoutubePlayerContext);
  if (!ctx) throw new Error('useYoutubePlayer must be used within YoutubePlayerProvider');
  return ctx;
}
