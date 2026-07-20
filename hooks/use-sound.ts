'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

type SoundType = 'click' | 'warp' | 'success' | 'hover';

const SOUNDS: Record<SoundType, { freq: number; duration: number; type: OscillatorType; volume: number; sweep?: number }> = {
  click: { freq: 800, duration: 0.05, type: 'sine', volume: 0.04 },
  hover: { freq: 1200, duration: 0.03, type: 'sine', volume: 0.02 },
  warp: { freq: 200, duration: 0.6, type: 'sawtooth', volume: 0.06, sweep: 800 },
  success: { freq: 523, duration: 0.3, type: 'sine', volume: 0.08, sweep: 400 },
};

export function useSound() {
  const [muted, setMuted] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('cosmic-sound-muted');
    if (stored === 'true') setMuted(true);
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      localStorage.setItem('cosmic-sound-muted', String(next));
      return next;
    });
  }, []);

  const play = useCallback((type: SoundType) => {
    if (muted) return;
    if (typeof window === 'undefined') return;
    if (!ctxRef.current) {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      if (!AC) return;
      ctxRef.current = new AC();
    }
    const ctx = ctxRef.current;
    if (ctx.state === 'suspended') ctx.resume();
    const config = SOUNDS[type];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = config.type;
    osc.frequency.setValueAtTime(config.freq, ctx.currentTime);
    if (config.sweep) {
      osc.frequency.exponentialRampToValueAtTime(
        config.freq + config.sweep,
        ctx.currentTime + config.duration
      );
    }
    gain.gain.setValueAtTime(config.volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + config.duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + config.duration);
  }, [muted]);

  return { play, muted, toggleMute };
}
