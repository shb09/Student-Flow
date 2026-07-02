import { useEffect, useRef, useCallback } from 'react';

const MAX_PARTICLES = 20;
const IDLE_TIMEOUT = 2000;

export default function CursorEffect() {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const lastPosRef = useRef({ x: 0, y: 0 });
  const lastTimeRef = useRef(0);
  const idleTimerRef = useRef(null);
  const animFrameRef = useRef(null);
  const visibleRef = useRef(true);

  const spawnParticle = useCallback((x, y, vx, vy) => {
    const particles = particlesRef.current;
    if (particles.length >= MAX_PARTICLES) {
      particles.shift();
    }
    particles.push({
      x, y, vx, vy,
      life: 1,
      size: Math.random() * 2.5 + 1.5,
      decay: 0.015 + Math.random() * 0.025,
    });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const handleMove = (e) => {
      const now = Date.now();
      const dt = now - lastTimeRef.current;
      const x = e.clientX;
      const y = e.clientY;

      if (dt > 0 && lastTimeRef.current > 0) {
        const dx = x - lastPosRef.current.x;
        const dy = y - lastPosRef.current.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const speed = dist / dt;

        if (speed > 0.3) {
          const count = Math.min(Math.floor(speed * 3), 4);
          for (let i = 0; i < count; i++) {
            const ratio = count > 1 ? i / (count - 1) : 0.5;
            const px = lastPosRef.current.x + dx * ratio;
            const py = lastPosRef.current.y + dy * ratio;
            const angle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 1.2;
            const spd = speed * 8 + Math.random() * 4;
            spawnParticle(px, py, Math.cos(angle) * spd, Math.sin(angle) * spd);
          }
        }
      }

      lastPosRef.current = { x, y };
      lastTimeRef.current = now;
      visibleRef.current = true;

      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => {
        visibleRef.current = false;
      }, IDLE_TIMEOUT);
    };

    window.addEventListener('mousemove', handleMove);

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const particles = particlesRef.current;

      if (visibleRef.current && lastTimeRef.current > 0) {
        const { x, y } = lastPosRef.current;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, 20);
        grad.addColorStop(0, 'rgba(99, 102, 241, 0.06)');
        grad.addColorStop(0.5, 'rgba(99, 102, 241, 0.02)');
        grad.addColorStop(1, 'rgba(99, 102, 241, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(x - 20, y - 20, 40, 40);
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * 0.016;
        p.y += p.vy * 0.016;
        p.life -= p.decay;
        p.vx *= 0.97;
        p.vy *= 0.97;

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(99, 102, 241, ${p.life * 0.4})`;
        ctx.fill();
      }

      animFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMove);
      cancelAnimationFrame(animFrameRef.current);
      clearTimeout(idleTimerRef.current);
    };
  }, [spawnParticle]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        pointerEvents: 'none',
      }}
    />
  );
}
