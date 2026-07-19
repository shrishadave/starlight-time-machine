'use client';

import { useEffect, useRef } from 'react';

interface StarFieldProps {
  density?: number;
  className?: string;
  parallax?: boolean;
}

/**
 * A lightweight 2D canvas starfield with parallax + twinkle.
 * Used as a decorative background layer across the app.
 */
export function StarField({ density = 1, className = '', parallax = true }: StarFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let stars: { x: number; y: number; z: number; r: number; tw: number; twSpeed: number; hue: number }[] = [];
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    function resize() {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.offsetWidth * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      ctx.scale(dpr, dpr);
      const count = Math.floor((canvas.offsetWidth * canvas.offsetHeight) / 4000 * density);
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.offsetWidth,
        y: Math.random() * canvas.offsetHeight,
        z: Math.random() * 0.8 + 0.2,
        r: Math.random() * 1.4 + 0.2,
        tw: Math.random() * Math.PI * 2,
        twSpeed: Math.random() * 0.02 + 0.005,
        hue: Math.random() < 0.15 ? (Math.random() < 0.5 ? 220 : 45) : 0,
      }));
    }

    function draw() {
      if (!canvas || !ctx) return;
      ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);
      mouseX += (targetX - mouseX) * 0.05;
      mouseY += (targetY - mouseY) * 0.05;
      for (const s of stars) {
        s.tw += s.twSpeed;
        const alpha = 0.4 + Math.sin(s.tw) * 0.4;
        const px = s.x + mouseX * s.z * 30;
        const py = s.y + mouseY * s.z * 30;
        ctx.beginPath();
        if (s.hue === 220) {
          ctx.fillStyle = `rgba(165, 200, 255, ${alpha})`;
        } else if (s.hue === 45) {
          ctx.fillStyle = `rgba(255, 220, 150, ${alpha})`;
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        }
        ctx.arc(px, py, s.r * s.z, 0, Math.PI * 2);
        ctx.fill();
        if (s.r > 1.1 && alpha > 0.6) {
          ctx.beginPath();
          ctx.fillStyle = `rgba(255,255,255,${alpha * 0.15})`;
          ctx.arc(px, py, s.r * s.z * 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(draw);
    }

    function onMove(e: MouseEvent) {
      if (!canvas) return;
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    }

    resize();
    draw();
    window.addEventListener('resize', resize);
    if (parallax) window.addEventListener('mousemove', onMove);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      if (parallax) window.removeEventListener('mousemove', onMove);
    };
  }, [density, parallax]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      aria-hidden
    />
  );
}
