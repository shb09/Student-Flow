import { useEffect, useRef } from 'react';
import { useMusic } from '../../context/MusicContext';

const YT_SCRIPT_ID = 'yt-api-script';

export default function GlobalYouTubePlayer() {
  const { playerRef, onPlayerReady, onPlayerStateChange } = useMusic();
  const apiReady = useRef(false);

  useEffect(() => {
    if (window.YT && window.YT.Player) {
      apiReady.current = true;
      return;
    }
    if (document.getElementById(YT_SCRIPT_ID)) return;
    const tag = document.createElement('script');
    tag.id = YT_SCRIPT_ID;
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.async = true;
    document.head.appendChild(tag);
  }, []);

  useEffect(() => {
    const orig = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      apiReady.current = true;
      orig?.();
    };
    return () => { window.onYouTubeIframeAPIReady = orig; };
  }, []);

  useEffect(() => {
    if (!apiReady.current && !window.YT) {
      const check = setInterval(() => {
        if (window.YT && window.YT.Player) {
          apiReady.current = true;
          clearInterval(check);
        }
      }, 200);
      return () => clearInterval(check);
    }
  }, []);

  useEffect(() => {
    if (!apiReady.current && !window.YT) return;
    const YT = window.YT;
    if (!YT || !YT.Player) return;
    if (playerRef.current) return;
    playerRef.current = new YT.Player('global-youtube-player', {
      height: '0',
      width: '0',
      playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        modestbranding: 1,
        playsinline: 1,
        rel: 0,
        origin: window.location.origin,
      },
      events: {
        onReady: onPlayerReady,
        onStateChange: onPlayerStateChange,
      },
    });
  }, [onPlayerReady, onPlayerStateChange, playerRef]);

  return (
    <div id="global-youtube-player" style={{
      position: 'fixed', width: 0, height: 0, overflow: 'hidden',
      opacity: 0, pointerEvents: 'none', zIndex: -1,
    }} />
  );
}
