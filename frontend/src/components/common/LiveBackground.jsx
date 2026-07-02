import { useEffect, useState, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

export default function LiveBackground() {
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
  const meshRef = useRef(null);

  useEffect(() => {
    const handleMouse = (e) => {
      setMousePos({ x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight });
    };
    window.addEventListener('mousemove', handleMouse);
    return () => window.removeEventListener('mousemove', handleMouse);
  }, []);

  const particles = useMemo(() =>
    Array.from({ length: 60 }, (_, i) => ({
      id: i,
      x: randomBetween(0, 100),
      y: randomBetween(0, 100),
      size: randomBetween(1.5, 4),
      opacity: randomBetween(0.05, 0.2),
      duration: randomBetween(12, 40),
      delay: randomBetween(0, 12),
      driftX: randomBetween(-20, 20),
      driftY: randomBetween(-20, 20),
    })), []);

  const orbs = useMemo(() =>
    Array.from({ length: 4 }, (_, i) => ({
      id: i,
      x: randomBetween(15, 85),
      y: randomBetween(15, 85),
      size: randomBetween(180, 350),
      duration: randomBetween(25, 45),
      delay: randomBetween(0, 8),
      color: i % 3 === 0 ? 'var(--primary)' : i % 3 === 1 ? 'var(--highlight)' : 'var(--support)',
    })), []);

  const rings = useMemo(() =>
    Array.from({ length: 3 }, (_, i) => ({
      id: i,
      x: randomBetween(20, 80),
      y: randomBetween(20, 80),
      size: randomBetween(40, 100),
      duration: randomBetween(18, 30),
      delay: randomBetween(0, 5),
      thickness: randomBetween(0.5, 1.5),
    })), []);

  const shapes = useMemo(() =>
    Array.from({ length: 6 }, (_, i) => ({
      id: i,
      x: randomBetween(5, 95),
      y: randomBetween(5, 95),
      size: randomBetween(6, 16),
      duration: randomBetween(20, 35),
      delay: randomBetween(0, 8),
      rotation: randomBetween(0, 360),
      opacity: randomBetween(0.03, 0.08),
      shape: i % 3,
    })), []);

  return (
    <div className="live-bg">
      {/* Mesh gradient */}
      <div
        ref={meshRef}
        className="live-bg-mesh"
        style={{
          transform: `translate(${(mousePos.x - 0.5) * -30}px, ${(mousePos.y - 0.5) * -30}px)`,
        }}
      />

      {/* Subtle dot grid */}
      <div className="live-bg-grid" />

      {/* Gradient orbs */}
      {orbs.map((o) => (
        <motion.div
          key={o.id}
          className="live-bg-orb"
          style={{
            left: `${o.x}%`,
            top: `${o.y}%`,
            width: o.size,
            height: o.size,
            background: `radial-gradient(circle, ${o.color}22 0%, transparent 70%)`,
          }}
          animate={{
            x: [0, randomBetween(-30, 30), 0],
            y: [0, randomBetween(-30, 30), 0],
            scale: [1, 1.08, 0.95, 1],
          }}
          transition={{
            duration: o.duration,
            repeat: Infinity,
            delay: o.delay,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Floating rings */}
      {rings.map((r) => (
        <motion.div
          key={r.id}
          className="live-bg-ring"
          style={{
            left: `${r.x}%`,
            top: `${r.y}%`,
            width: r.size,
            height: r.size,
            borderWidth: r.thickness,
          }}
          animate={{
            x: [0, randomBetween(-15, 15), 0],
            y: [0, randomBetween(-15, 15), 0],
            rotate: [0, 180, 360],
            opacity: [r.thickness * 0.06, r.thickness * 0.12, r.thickness * 0.06],
          }}
          transition={{
            duration: r.duration,
            repeat: Infinity,
            delay: r.delay,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Floating geometric shapes */}
      {shapes.map((s) => (
        <motion.div
          key={s.id}
          className={`live-bg-shape live-bg-shape-${s.shape}`}
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.size,
            height: s.size,
            opacity: s.opacity,
            rotate: s.rotation,
          }}
          animate={{
            y: [0, randomBetween(-20, -50), 0],
            rotate: [s.rotation, s.rotation + 360],
          }}
          transition={{
            duration: s.duration,
            repeat: Infinity,
            delay: s.delay,
            ease: 'linear',
          }}
        />
      ))}

      {/* Particles */}
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="live-bg-particle"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            opacity: p.opacity,
          }}
          animate={{
            y: [0, p.driftY, 0, -p.driftY, 0],
            x: [0, p.driftX, 0, -p.driftX, 0],
            opacity: [p.opacity, p.opacity * 1.8, p.opacity * 0.6, p.opacity],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Ambient cursor glow */}
      <div
        className="live-bg-cursor"
        style={{
          left: `${mousePos.x * 100}%`,
          top: `${mousePos.y * 100}%`,
        }}
      />
    </div>
  );
}
