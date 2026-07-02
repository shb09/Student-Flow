import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const blobs = [
  { color: 'var(--primary)', size: 400, x: '10%', y: '20%', duration: 25 },
  { color: 'var(--highlight)', size: 300, x: '70%', y: '60%', duration: 30 },
  { color: 'var(--support)', size: 350, x: '50%', y: '10%', duration: 28 },
  { color: 'var(--secondary)', size: 250, x: '20%', y: '70%', duration: 22 },
  { color: 'var(--primary)', size: 200, x: '80%', y: '80%', duration: 35 },
];

export default function AmbientBackground() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return null;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none',
      overflow: 'hidden',
    }}>
      {blobs.map((blob, i) => (
        <motion.div
          key={i}
          style={{
            position: 'absolute',
            width: blob.size,
            height: blob.size,
            left: blob.x,
            top: blob.y,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${blob.color}22 0%, ${blob.color}11 40%, transparent 70%)`,
            willChange: 'transform',
          }}
          animate={{
            x: [0, 30, -20, 40, 0],
            y: [0, -40, 30, -20, 0],
            scale: [1, 1.08, 0.95, 1.04, 1],
          }}
          transition={{
            duration: blob.duration,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}
