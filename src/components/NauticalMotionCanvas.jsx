import { useEffect, useRef } from 'react';

/**
 * High-performance HTML5 Canvas cinematic overlay for Nautical Voyage motion:
 * - "cover": Floating golden stardust + gentle water-light ripples along the lower horizon
 * - "ocean": Midnight Deep Navy layered ocean swells with shimmering golden moonlight path
 * - "lighthouse": Warm dawn horizon glow + slowly sweeping sacred lighthouse light beam
 * - "starlight": Shimmering gold starlight particles harmonizing with Anya's starry navy gown
 *
 * Uses IntersectionObserver to pause rendering when scrolled out of view.
 */
export default function NauticalMotionCanvas({
  mode = 'cover',
  className = '',
  density = 1,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let animationId = null;
    let isVisible = true;
    let width = 0;
    let height = 0;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(rect.width, 320);
      height = Math.max(rect.height, 240);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const particleCount = Math.round(
      (mode === 'starlight' ? 56 : mode === 'cover' ? 42 : mode === 'ocean' ? 28 : 24) * density
    );

    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.9 + 0.5,
      vx: (Math.random() - 0.5) * 0.24,
      vy: mode === 'starlight' ? -(Math.random() * 0.16 + 0.04) : -(Math.random() * 0.3 + 0.08),
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: Math.random() * 0.025 + 0.012,
      isCrossStar: Math.random() > 0.78,
    }));

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.02 }
    );
    observer.observe(canvas);

    window.addEventListener('resize', resize, { passive: true });

    let t = 0;

    const drawParticles = (goldAlphaScale = 1) => {
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx + Math.sin(t * 0.008 + p.phase) * 0.12;
        p.y += p.vy;
        p.phase += p.twinkleSpeed;

        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        const twinkle = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(p.phase));
        const alpha = twinkle * 0.78 * goldAlphaScale;

        // Soft halo
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.8);
        grad.addColorStop(0, `rgba(243, 227, 189, ${alpha})`);
        grad.addColorStop(0.45, `rgba(197, 160, 89, ${alpha * 0.45})`);
        grad.addColorStop(1, 'rgba(197, 160, 89, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3.8, 0, Math.PI * 2);
        ctx.fill();

        // 4-point star sparkle for starry gown resonance
        if (p.isCrossStar && (mode === 'starlight' || mode === 'cover')) {
          const arm = p.r * (2.6 + twinkle * 2.2);
          ctx.strokeStyle = `rgba(248, 236, 206, ${alpha * 0.7})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(p.x - arm, p.y);
          ctx.lineTo(p.x + arm, p.y);
          ctx.moveTo(p.x, p.y - arm);
          ctx.lineTo(p.x, p.y + arm);
          ctx.stroke();
        }
      }
    };

    const drawWaterRipples = (horizonRatio = 0.78, intensity = 1) => {
      const horizonY = height * horizonRatio;
      const bandHeight = height - horizonY;
      const lines = 16;

      for (let i = 0; i < lines; i += 1) {
        const progress = i / lines;
        const y = horizonY + progress * bandHeight;
        const waveAmp = 2 + progress * 5.5;
        const alpha = (0.04 + (1 - progress) * 0.14) * intensity;

        ctx.beginPath();
        ctx.strokeStyle = `rgba(228, 200, 136, ${alpha})`;
        ctx.lineWidth = 0.8 + progress * 0.9;

        const segments = 24;
        for (let s = 0; s <= segments; s += 1) {
          const x = (s / segments) * width;
          const wave =
            Math.sin(s * 0.65 + t * 0.025 + i * 0.9) * waveAmp +
            Math.cos(s * 0.35 - t * 0.018 + i) * (waveAmp * 0.45);
          if (s === 0) ctx.moveTo(x, y + wave);
          else ctx.lineTo(x, y + wave);
        }
        ctx.stroke();

        // Shimmering moonlight glints along the center water column
        const glintWidth = (18 + progress * 90) * (0.75 + 0.25 * Math.sin(t * 0.03 + i));
        const glintX = width * 0.5 + Math.sin(t * 0.016 + i * 1.3) * (12 + progress * 24);
        const glintGrad = ctx.createLinearGradient(
          glintX - glintWidth,
          y,
          glintX + glintWidth,
          y
        );
        glintGrad.addColorStop(0, 'rgba(243, 227, 189, 0)');
        glintGrad.addColorStop(0.5, `rgba(243, 227, 189, ${alpha * 1.45})`);
        glintGrad.addColorStop(1, 'rgba(243, 227, 189, 0)');
        ctx.strokeStyle = glintGrad;
        ctx.lineWidth = 1.4 + progress * 1.1;
        ctx.beginPath();
        ctx.moveTo(glintX - glintWidth, y);
        ctx.lineTo(glintX + glintWidth, y);
        ctx.stroke();
      }
    };

    const drawOceanSwells = () => {
      const waveConfigs = [
        { base: 0.68, amp: 14, freq: 0.008, speed: 0.014, color: 'rgba(17, 34, 64, 0.38)' },
        { base: 0.76, amp: 18, freq: 0.01, speed: -0.018, color: 'rgba(10, 25, 47, 0.52)' },
        { base: 0.85, amp: 12, freq: 0.013, speed: 0.022, color: 'rgba(6, 16, 31, 0.68)' },
      ];

      waveConfigs.forEach((w, idx) => {
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width; x += 14) {
          const y =
            height * w.base +
            Math.sin(x * w.freq + t * w.speed + idx * 2) * w.amp +
            Math.cos(x * w.freq * 0.5 - t * w.speed * 0.7) * (w.amp * 0.4);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fillStyle = w.color;
        ctx.fill();
      });

      drawWaterRipples(0.68, 0.9);
    };

    const drawLighthouseBeam = () => {
      // Subtle dawn horizon warm aura
      const originX = width * 0.86;
      const originY = height * 0.22;

      const glow = ctx.createRadialGradient(originX, originY, 4, originX, originY, width * 0.55);
      glow.addColorStop(0, 'rgba(243, 227, 189, 0.32)');
      glow.addColorStop(0.25, 'rgba(197, 160, 89, 0.14)');
      glow.addColorStop(1, 'rgba(197, 160, 89, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Sweeping sacred beam
      const sweepAngle = Math.PI + 0.18 + Math.sin(t * 0.011) * 0.32;
      const beamLength = Math.max(width, height) * 1.25;
      const spread = 0.16;

      ctx.save();
      ctx.translate(originX, originY);
      ctx.rotate(sweepAngle);

      const beamGrad = ctx.createLinearGradient(0, 0, beamLength, 0);
      beamGrad.addColorStop(0, 'rgba(248, 236, 206, 0.26)');
      beamGrad.addColorStop(0.45, 'rgba(197, 160, 89, 0.09)');
      beamGrad.addColorStop(1, 'rgba(197, 160, 89, 0)');

      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(beamLength, -beamLength * Math.tan(spread));
      ctx.lineTo(beamLength, beamLength * Math.tan(spread));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const render = () => {
      animationId = requestAnimationFrame(render);
      if (!isVisible) return;

      t += 1;
      ctx.clearRect(0, 0, width, height);

      if (mode === 'cover') {
        drawWaterRipples(0.8, 0.85);
        drawParticles(1);
      } else if (mode === 'ocean') {
        drawOceanSwells();
        drawParticles(0.85);
      } else if (mode === 'lighthouse') {
        drawLighthouseBeam();
        drawParticles(0.75);
      } else if (mode === 'starlight') {
        drawParticles(1.15);
      }
    };

    render();

    return () => {
      if (animationId) cancelAnimationFrame(animationId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [mode, density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
