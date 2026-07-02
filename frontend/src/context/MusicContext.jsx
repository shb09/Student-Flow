import { createContext, useContext, useRef, useState, useCallback, useEffect } from 'react';

const STUDY_MUSIC = [
  { id: 'v1', title: 'Coding Focus', artist: 'Lofi Girl', src: 'X4VbdwhkE10', icon: '💻' },
  { id: 'v2', title: 'Deep Focus', artist: 'Study Beats', src: 'JCKBaJDRMw4', icon: '🎧' },
  { id: 'v3', title: 'Study Session', artist: 'Lofi Girl', src: 'fhL67fnDXcU', icon: '📚' },
  { id: 'v4', title: 'Lofi Beats', artist: 'Chillhop', src: 'jfKfPfyJRdk', icon: '🎵' },
  { id: 'v5', title: 'Rainy Night', artist: 'Chillhop', src: '5qap5aO4i9A', icon: '🌧️' },
  { id: 'v6', title: 'Jazz Study', artist: 'Jazz Lounge', src: 'DWba6tLSJno', icon: '🎷' },
  { id: 'v7', title: 'Nature Sounds', artist: 'Ambient', src: 'eKFTSSKCzWA', icon: '🌿' },
  { id: 'v8', title: 'Synthwave 84', artist: 'Retro Wave', src: 'lN6IqL9L5qA', icon: '🌆' },
];

const MusicContext = createContext(null);

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function MusicProvider({ children }) {
  const [playlist] = useState(STUDY_MUSIC);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolumeState] = useState(0.5);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [loop, setLoop] = useState(false);
  const [shuffledOrder, setShuffledOrder] = useState([]);
  const [minimized, setMinimized] = useState(true);
  const [dock, setDock] = useState('left');
  const playerRef = useRef(null);
  const readyRef = useRef(false);
  const [youtubeReady, setYoutubeReady] = useState(false);

  const currentTrack = currentIndex >= 0 ? playlist[currentIndex] : null;

  const effectiveOrder = shuffle ? shuffledOrder : playlist.map((_, i) => i);
  const effectiveIndex = currentIndex >= 0 ? effectiveOrder.indexOf(currentIndex) : -1;

  useEffect(() => {
    if (shuffle && shuffledOrder.length === 0) {
      setShuffledOrder(shuffleArray(playlist.map((_, i) => i)));
    }
  }, [shuffle, playlist, shuffledOrder.length]);

  const loadTrack = useCallback((index) => {
    if (!playerRef.current || !readyRef.current) return;
    const track = playlist[index];
    if (!track) return;
    playerRef.current.loadVideoById(track.src);
    playerRef.current.setVolume(muted ? 0 : volume * 100);
    playerRef.current.playVideo();
    setPlaying(true);
  }, [playlist, volume, muted]);

  const play = useCallback((index) => {
    if (index !== undefined && index >= 0 && index < playlist.length) {
      if (shuffle && shuffledOrder.length === 0) {
        setShuffledOrder(shuffleArray(playlist.map((_, i) => i)));
      }
      setCurrentIndex(index);
    }
  }, [playlist.length, shuffle, shuffledOrder.length]);

  useEffect(() => {
    if (currentIndex >= 0 && playerRef.current && readyRef.current) {
      loadTrack(currentIndex);
    }
  }, [currentIndex, loadTrack]);

  const togglePlay = useCallback(() => {
    if (currentIndex < 0) {
      play(0);
      return;
    }
    if (!playerRef.current || !readyRef.current) return;
    if (playing) {
      playerRef.current.pauseVideo();
      setPlaying(false);
    } else {
      playerRef.current.playVideo();
      setPlaying(true);
    }
  }, [currentIndex, playing, play]);

  const next = useCallback(() => {
    if (effectiveIndex < 0) { play(0); return; }
    const nextEff = (effectiveIndex + 1) % effectiveOrder.length;
    const nextReal = effectiveOrder[nextEff];
    setCurrentIndex(nextReal);
  }, [effectiveIndex, effectiveOrder, play]);

  const prev = useCallback(() => {
    if (effectiveIndex < 0) { play(0); return; }
    const prevEff = (effectiveIndex - 1 + effectiveOrder.length) % effectiveOrder.length;
    const prevReal = effectiveOrder[prevEff];
    setCurrentIndex(prevReal);
  }, [effectiveIndex, effectiveOrder, play]);

  const toggleShuffle = useCallback(() => {
    setShuffle(prev => {
      if (!prev) {
        const fresh = shuffleArray(playlist.map((_, i) => i));
        setShuffledOrder(fresh);
      }
      return !prev;
    });
  }, [playlist]);

  const toggleLoop = useCallback(() => setLoop(prev => !prev), []);

  const setVolume = useCallback((v) => {
    const val = Math.max(0, Math.min(1, v));
    setVolumeState(val);
    setMuted(false);
    if (playerRef.current && readyRef.current) {
      playerRef.current.setVolume(val * 100);
    }
  }, []);

  const toggleMute = useCallback(() => {
    setMuted(prev => {
      if (playerRef.current && readyRef.current) {
        if (!prev) {
          playerRef.current.setVolume(0);
        } else {
          playerRef.current.setVolume(volume * 100);
        }
      }
      return !prev;
    });
  }, [volume]);

  const onPlayerReady = useCallback((event) => {
    readyRef.current = true;
    setYoutubeReady(true);
    if (currentIndex >= 0) {
      event.target.loadVideoById(playlist[currentIndex].src);
      event.target.setVolume(muted ? 0 : volume * 100);
      if (playing) event.target.playVideo();
    }
  }, [currentIndex, playlist, volume, muted, playing]);

  const onPlayerStateChange = useCallback((event) => {
    if (event.data === 1) setPlaying(true);
    if (event.data === 2) setPlaying(false);
    if (event.data === 0) {
      if (loop && currentIndex >= 0) {
        loadTrack(currentIndex);
      } else {
        next();
      }
    }
  }, [loop, currentIndex, loadTrack, next]);

  const value = {
    playlist,
    currentTrack,
    currentIndex,
    playing,
    volume,
    muted,
    shuffle,
    loop,
    minimized,
    setMinimized,
    dock,
    setDock,
    play,
    togglePlay,
    next,
    prev,
    toggleShuffle,
    toggleLoop,
    setVolume,
    toggleMute,
    playerRef,
    youtubeReady,
    onPlayerReady,
    onPlayerStateChange,
  };

  return (
    <MusicContext.Provider value={value}>
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const ctx = useContext(MusicContext);
  if (!ctx) throw new Error('useMusic must be used within MusicProvider');
  return ctx;
}
