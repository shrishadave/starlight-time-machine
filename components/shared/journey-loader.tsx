'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';

const PHASES = [
  'Preparing Telescope...',
  'Receiving Ancient Light...',
  'Calculating Light Travel...',
  'Crossing Space...',
  'Entering Timeline...',
  'Arrived.',
];

interface JourneyLoaderProps {
  active: boolean;
  onComplete: () => void;
  starName?: string;
  distance?: number;
}

export function JourneyLoader({ active, onComplete, starName, distance }: JourneyLoaderProps) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!active) {
      setPhase(0);
      return;
    }
    setPhase(0);
    const timers: ReturnType<typeof setTimeout>[] = [];
    PHASES.forEach((_, i) => {
      timers.push(setTimeout(() => setPhase(i), i * 700));
    });
    timers.push(setTimeout(() => onComplete(), PHASES.length * 700 + 200));
    return () => timers.forEach(clearTimeout);
  }, [active, onComplete]);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex items-center justify-center bg-space-black/95 backdrop-blur-xl"
        >
          {/* Warp starlines */}
          <div className="absolute inset-0 overflow-hidden">
            {Array.from({ length: 80 }).map((_, i) => {
              const angle = (i / 80) * Math.PI * 2;
              const delay = (i % 10) * 0.05;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: [0, 1, 0], scale: [0, 1, 12] }}
                  transition={{ duration: 2, delay, repeat: Infinity, ease: 'easeIn' }}
                  className="absolute left-1/2 top-1/2 h-px w-32 origin-left"
                  style={{
                    background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.8))',
                    transform: `rotate(${angle}rad)`,
                  }}
                />
              );
            })}
          </div>

          <div className="relative z-10 flex flex-col items-center gap-8 px-6 text-center">
            {/* Central pulsing star */}
            <motion.div
              animate={{ scale: [1, 1.2, 1], opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="relative flex h-24 w-24 items-center justify-center"
            >
              <div className="absolute inset-0 rounded-full bg-space-gold/30 blur-2xl" />
              <div className="absolute inset-4 rounded-full bg-gradient-to-br from-white to-space-gold blur-md" />
              <div className="relative h-12 w-12 rounded-full bg-white shadow-[0_0_60px_20px_rgba(251,191,36,0.6)]" />
            </motion.div>

            <div className="space-y-2">
              {starName && (
                <p className="text-xs uppercase tracking-[0.3em] text-space-gold/80">
                  Traveling to {starName}
                </p>
              )}
              {distance && (
                <p className="font-mono text-xs text-white/40">
                  {distance.toLocaleString()} light-years · {(distance * 9.461e12).toExponential(2)} km
                </p>
              )}
            </div>

            {/* Phases */}
            <div className="flex flex-col items-center gap-2">
              {PHASES.map((p, i) => (
                <motion.p
                  key={p}
                  animate={{
                    opacity: i === phase ? 1 : i < phase ? 0.3 : 0.1,
                    scale: i === phase ? 1 : 0.95,
                  }}
                  transition={{ duration: 0.3 }}
                  className={cn(
                    'font-display text-sm tracking-wide',
                    i === phase ? 'text-white' : 'text-white/40'
                  )}
                >
                  {p}
                </motion.p>
              ))}
            </div>

            {/* Progress bar */}
            <div className="h-0.5 w-56 overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: `${((phase + 1) / PHASES.length) * 100}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-space-cosmic via-space-nebula to-space-gold"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function cn(...classes: (string | false | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
