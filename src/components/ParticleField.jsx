import { useEffect, useRef } from 'react';

// Lightweight 2D Canvas ambient particle field (~2KB, zero WebGL / Three.js overhead).
// Pre-renders tiny radial dot sprites once per theme change so each frame is just
// fast drawImage calls, pauses when the tab is hidden, and respects prefers-reduced-motion.

const LIGHT_PALETTE = [
  { color: '#b87a1e', alpha: 0.32 }, // sunlit ochre
  { color: '#24493d', alpha: 0.22 }, // deep pine
  { color: '#2b5f86', alpha: 0.24 }, // calm lake
  { color: '#9e472c', alpha: 0.20 }, // warm clay
];

const DARK_PALETTE = [
  { color: '#e8bc6b', alpha: 0.44 }, // warm gold dust
  { color: '#7fbfa0', alpha: 0.34 }, // canopy pine
  { color: '#7ec0e6', alpha: 0.34 }, // moonlight lake
  { color: '#e39378', alpha: 0.28 }, // soft clay
];

const SPRITE_SIZE = 24;
const REPULSION_RADIUS = 120;
const REPULSION_STRENGTH = 28;

function createSprites(palette) {
  return palette.map(({ color, alpha }) => {
    const offscreen = document.createElement('canvas');
    offscreen.width = SPRITE_SIZE;
    offscreen.height = SPRITE_SIZE;
    const ctx = offscreen.getContext('2d');
    const half = SPRITE_SIZE / 2;

    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, color);
    grad.addColorStop(0.45, color);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.globalAlpha = alpha;
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
    return offscreen;
  });
}

export default function ParticleField() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const isDark = () => document.documentElement.classList.contains('dark');
    let sprites = createSprites(isDark() ? DARK_PALETTE : LIGHT_PALETTE);

    // Scale particle count gently with screen width so mobile stays ultra-light
    const count = Math.min(60, Math.max(24, Math.floor(width / 26)));

    const particles = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      ox: 0,
      oy: 0,
      size: 6 + Math.random() * 10,
      speedY: 10 + Math.random() * 14, // px per second downward drift
      phase: Math.random() * Math.PI * 2,
      swayAmp: 12 + Math.random() * 18,
      swayFreq: 0.35 + Math.random() * 0.35,
      spriteIndex: i % LIGHT_PALETTE.length,
    }));

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reducedMotion) renderFrame(0, 0);
    }

    resize();

    const mouse = { x: -9999, y: -9999, active: false };
    function onPointerMove(e) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    }
    function onPointerLeave() {
      mouse.active = false;
    }

    function renderFrame(dt, elapsed) {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (dt > 0) {
          p.y += p.speedY * dt;
          if (p.y > height + p.size) {
            p.y = -p.size;
            p.x = Math.random() * width;
          }
        }

        const sway = Math.sin(elapsed * p.swayFreq + p.phase) * p.swayAmp;
        const baseX = p.x + sway;
        const baseY = p.y;

        let targetOx = 0;
        let targetOy = 0;
        if (mouse.active && dt > 0) {
          const dx = baseX - mouse.x;
          const dy = baseY - mouse.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < REPULSION_RADIUS * REPULSION_RADIUS && distSq > 0.01) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / REPULSION_RADIUS) * REPULSION_STRENGTH;
            targetOx = (dx / dist) * force;
            targetOy = (dy / dist) * force;
          }
        }

        p.ox += (targetOx - p.ox) * 0.08;
        p.oy += (targetOy - p.oy) * 0.08;

        const drawX = baseX + p.ox - p.size / 2;
        const drawY = baseY + p.oy - p.size / 2;
        ctx.drawImage(sprites[p.spriteIndex], drawX, drawY, p.size, p.size);
      }
    }

    // Re-bake sprites when the user toggles light/dark theme
    const themeObserver = new MutationObserver(() => {
      sprites = createSprites(isDark() ? DARK_PALETTE : LIGHT_PALETTE);
      if (reducedMotion) renderFrame(0, 0);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    if (reducedMotion) {
      renderFrame(0, 0);
      window.addEventListener('resize', resize, { passive: true });
      return () => {
        window.removeEventListener('resize', resize);
        themeObserver.disconnect();
      };
    }

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    function tick(now) {
      rafId = requestAnimationFrame(tick);
      if (document.hidden) {
        lastTime = now;
        return;
      }
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;
      renderFrame(dt, elapsed);
    }

    rafId = requestAnimationFrame(tick);

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      themeObserver.disconnect();
    };
  }, []);

  return (
    <div className="fixed inset-0 -z-10 pointer-events-none" aria-hidden="true">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}
