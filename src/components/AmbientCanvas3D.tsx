import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  z: number;
  size: number;
  alpha: number;
  speedZ: number;
}

export function AmbientCanvas3D() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const PARTICLE_COUNT = window.innerWidth < 768 ? 45 : 90;
    const MAX_Z = 1200;

    const particles: Particle[] = Array.from({ length: PARTICLE_COUNT }, () => ({
      x: (Math.random() - 0.5) * width * 1.8,
      y: (Math.random() - 0.5) * height * 1.8,
      z: Math.random() * MAX_Z,
      size: 0.8 + Math.random() * 1.8,
      alpha: 0.15 + Math.random() * 0.45,
      speedZ: 0.35 + Math.random() * 0.65,
    }));

    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;
    let scrollVelocity = 0;
    let lastScrollY = window.scrollY;
    let rafId = 0;

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const onPointerMove = (e: PointerEvent) => {
      targetMouseX = (e.clientX / width - 0.5) * 90;
      targetMouseY = (e.clientY / height - 0.5) * 60;
    };

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY;
      scrollVelocity = Math.min(18, Math.max(-18, delta * 0.25));
      lastScrollY = currentY;
    };

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;
      scrollVelocity *= 0.92;

      const cx = width / 2;
      const cy = height / 2;
      const focalLength = 420;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.z -= p.speedZ + Math.abs(scrollVelocity) * 0.45;

        if (p.z <= 1) {
          p.z = MAX_Z;
          p.x = (Math.random() - 0.5) * width * 1.8;
          p.y = (Math.random() - 0.5) * height * 1.8;
        }

        const scale = focalLength / (focalLength + p.z);
        const screenX = cx + (p.x - mouseX * (1 - scale)) * scale;
        const screenY = cy + (p.y - mouseY * (1 - scale)) * scale;

        if (screenX < -20 || screenX > width + 20 || screenY < -20 || screenY > height + 20) {
          continue;
        }

        const radius = Math.max(0.4, p.size * scale * 1.6);
        const depthAlpha = p.alpha * (1 - p.z / MAX_Z);

        ctx.beginPath();
        ctx.arc(screenX, screenY, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${depthAlpha.toFixed(3)})`;
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none opacity-65"
    />
  );
}
