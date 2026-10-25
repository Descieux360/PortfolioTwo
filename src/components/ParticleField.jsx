import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const PARTICLE_COUNT = 110;
const FIELD_WIDTH = 16;
const FIELD_DEPTH = 10;
const FIELD_TOP = 8;
const FIELD_BOTTOM = -8;
const DRIFT_SPEED = 0.35;
const WAVE_AMPLITUDE = 0.25;
const WAVE_FREQUENCY = 0.3;
const REPULSION_RADIUS = 2.2;
const REPULSION_STRENGTH = 1.4;
const RETURN_LERP = 0.06;

//#FFD700 #D9B876

const PARTICLE_COLOR = '#FFD700';
const LIGHT_OPACITY = 0.24;
const DARK_OPACITY = 0.42;

function createDustTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.4, 'rgba(255,255,255,0.6)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export default function ParticleField() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = canvas.parentElement;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      50,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.z = 12;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x000000, 0);

    // Per-particle data, kept as flat arrays for performance
    const basePositions = new Float32Array(PARTICLE_COUNT * 3);
    const phases = new Float32Array(PARTICLE_COUNT);
    const waveFreqs = new Float32Array(PARTICLE_COUNT);
    const speeds = new Float32Array(PARTICLE_COUNT);
    const offsets = new Float32Array(PARTICLE_COUNT * 2); // current repulsion offset (x, y)

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      basePositions[i * 3] = (Math.random() - 0.5) * FIELD_WIDTH;
      basePositions[i * 3 + 1] = FIELD_BOTTOM + Math.random() * (FIELD_TOP - FIELD_BOTTOM);
      basePositions[i * 3 + 2] = (Math.random() - 0.5) * FIELD_DEPTH;
      phases[i] = Math.random() * Math.PI * 2;
      waveFreqs[i] = WAVE_FREQUENCY * (0.7 + Math.random() * 0.6);
      speeds[i] = DRIFT_SPEED * (0.6 + Math.random() * 0.8);
    }

    const geometry = new THREE.BufferGeometry();
    const drawPositions = new Float32Array(basePositions);
    geometry.setAttribute('position', new THREE.BufferAttribute(drawPositions, 3));

    const texture = createDustTexture();
    const material = new THREE.PointsMaterial({
      size: 0.16,
      map: texture,
      color: new THREE.Color(PARTICLE_COLOR),
      transparent: true,
      opacity: LIGHT_OPACITY,
      blending: THREE.NormalBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    // Gold dust needs more presence against the dark canopy background,
    // and a lighter touch against the cream light background.
    function applyThemeOpacity() {
      const isDark = document.documentElement.classList.contains('dark');
      material.opacity = isDark ? DARK_OPACITY : LIGHT_OPACITY;
    }
    applyThemeOpacity();

    const themeObserver = new MutationObserver(applyThemeOpacity);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    // Mouse repulsion via a camera-facing plane at z = 0
    const raycaster = new THREE.Raycaster();
    const mouseNDC = new THREE.Vector2(-10, -10);
    const repulsionPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const mouseWorld = new THREE.Vector3();
    let hasMouse = false;

    function handlePointerMove(event) {
      const rect = container.getBoundingClientRect();
      mouseNDC.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouseNDC.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      hasMouse = true;
    }
    function handlePointerLeave() {
      hasMouse = false;
    }
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerleave', handlePointerLeave);

    function handleResize() {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let frameId;

    function animate() {
      frameId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      if (hasMouse) {
        raycaster.setFromCamera(mouseNDC, camera);
        raycaster.ray.intersectPlane(repulsionPlane, mouseWorld);
      }

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const bi = i * 3;

        basePositions[bi + 1] += speeds[i] * dt;
        if (basePositions[bi + 1] > FIELD_TOP) {
          basePositions[bi + 1] = FIELD_BOTTOM;
          basePositions[bi] = (Math.random() - 0.5) * FIELD_WIDTH;
          basePositions[bi + 2] = (Math.random() - 0.5) * FIELD_DEPTH;
        }

        const wave = Math.sin(t * waveFreqs[i] + phases[i]) * WAVE_AMPLITUDE;

        let targetOx = 0;
        let targetOy = 0;
        if (hasMouse) {
          const dx = basePositions[bi] + wave - mouseWorld.x;
          const dy = basePositions[bi + 1] - mouseWorld.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < REPULSION_RADIUS && dist > 0.0001) {
            const force = (1 - dist / REPULSION_RADIUS) * REPULSION_STRENGTH;
            targetOx = (dx / dist) * force;
            targetOy = (dy / dist) * force;
          }
        }

        const oi = i * 2;
        offsets[oi] += (targetOx - offsets[oi]) * RETURN_LERP;
        offsets[oi + 1] += (targetOy - offsets[oi + 1]) * RETURN_LERP;

        drawPositions[bi] = basePositions[bi] + wave + offsets[oi];
        drawPositions[bi + 1] = basePositions[bi + 1] + offsets[oi + 1];
        drawPositions[bi + 2] = basePositions[bi + 2];
      }

      geometry.attributes.position.needsUpdate = true;
      renderer.render(scene, camera);
    }
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('resize', handleResize);
      themeObserver.disconnect();
      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="fixed inset-0 -z-10 pointer-events-none">
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  );
}