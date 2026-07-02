import { useEffect, useRef } from 'react';

let seq = '';
let seqTimer = null;
const SEQ_RESET = 500;

function isInputTarget(el) {
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}

function matchKey(e, keyStr) {
  const parts = keyStr.toLowerCase().split('+');
  const hasCtrl = parts.includes('ctrl') || parts.includes('cmd') || parts.includes('meta');
  const hasShift = parts.includes('shift');
  const hasAlt = parts.includes('alt');
  const key = parts[parts.length - 1];

  if (hasCtrl && !e.ctrlKey && !e.metaKey) return false;
  if (hasShift && !e.shiftKey) return false;
  if (hasAlt && !e.altKey) return false;
  if (!hasCtrl && !hasShift && !hasAlt && (e.ctrlKey || e.metaKey || e.altKey)) return false;

  if (key === 'escape') return e.key === 'Escape';
  if (key === 'enter') return e.key === 'Enter';
  if (key === 'space') return e.key === ' ';
  if (key === 'tab') return e.key === 'Tab';
  if (key.length === 1) return e.key.toLowerCase() === key;
  return e.key === key;
}

export default function useShortcut(shortcuts) {
  const saved = useRef(shortcuts);
  saved.current = shortcuts;

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isInputTarget(e.target)) return;

      for (const s of saved.current) {
        const keys = s.keys.toLowerCase().trim();

        if (keys.includes(' ')) {
          const parts = keys.split(/\s+/);
          const ch = e.key.toLowerCase();
          if (ch.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) {
            seq = '';
            continue;
          }

          if (!seq && ch === parts[0]) {
            seq = ch;
            clearTimeout(seqTimer);
            seqTimer = setTimeout(() => { seq = ''; }, SEQ_RESET);
            e.preventDefault();
            return;
          }

          if (seq === parts[0] && ch === parts[1]) {
            seq = '';
            clearTimeout(seqTimer);
            e.preventDefault();
            s.action();
            return;
          }

          if (seq && ch !== parts[1]) {
            seq = '';
            clearTimeout(seqTimer);
          }
          continue;
        }

        if (matchKey(e, keys)) {
          e.preventDefault();
          s.action();
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
}
