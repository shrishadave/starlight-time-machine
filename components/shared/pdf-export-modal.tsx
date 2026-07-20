'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Rocket, CheckCircle2, Loader2 } from 'lucide-react';

interface PdfExportModalProps {
  active: boolean;
  onComplete: () => void;
}

const STEPS = [
  'Initializing telemetry...',
  'Compiling stellar data...',
  'Rendering NASA information sheet...',
  'Finalizing document...',
  'Download ready',
];

export function PdfExportModal({ active, onComplete }: PdfExportModalProps) {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!active) {
      setStep(0);
      setDone(false);
      return;
    }
    setStep(0);
    setDone(false);
    const timers: ReturnType<typeof setTimeout>[] = [];
    STEPS.forEach((_, i) => {
      timers.push(setTimeout(() => setStep(i), i * 500));
    });
    timers.push(setTimeout(() => setDone(true), STEPS.length * 500));
    timers.push(setTimeout(() => onComplete(), STEPS.length * 500 + 1200));
    return () => timers.forEach(clearTimeout);
  }, [active, onComplete]);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex items-center justify-center bg-space-black/80 backdrop-blur-md"
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="glass-strong relative w-full max-w-md overflow-hidden rounded-3xl p-8 text-center"
          >
            {/* Rocket animation */}
            <div className="relative mx-auto mb-6 h-24 w-full overflow-hidden">
              {!done ? (
                <motion.div
                  animate={{ y: [0, -8, 0], rotate: [-2, 2, -2] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="absolute left-1/2 top-0 -translate-x-1/2"
                >
                  <Rocket className="h-16 w-16 text-space-gold" />
                </motion.div>
              ) : (
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 200 }}
                  className="absolute left-1/2 top-0 -translate-x-1/2"
                >
                  <CheckCircle2 className="h-16 w-16 text-emerald-400" />
                </motion.div>
              )}
              {/* Exhaust flames */}
              {!done && (
                <motion.div
                  animate={{ scaleY: [0.8, 1.2, 0.8], opacity: [0.6, 1, 0.6] }}
                  transition={{ duration: 0.3, repeat: Infinity }}
                  className="absolute left-1/2 top-16 h-12 w-3 -translate-x-1/2 rounded-full bg-gradient-to-b from-space-gold via-orange-500 to-transparent"
                  style={{ filter: 'blur(2px)' }}
                />
              )}
            </div>

            <h3 className="font-display text-xl font-semibold text-white">
              {done ? 'NASA Information Sheet Ready!' : 'Generating NASA Information Sheet...'}
            </h3>

            {/* Steps */}
            <div className="mt-6 space-y-2">
              {STEPS.map((s, i) => (
                <motion.div
                  key={s}
                  animate={{
                    opacity: i <= step ? 1 : 0.3,
                  }}
                  className="flex items-center gap-2 text-sm"
                >
                  {i < step || done ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : i === step && !done ? (
                    <Loader2 className="h-4 w-4 animate-spin text-space-gold" />
                  ) : (
                    <div className="h-4 w-4 rounded-full border border-white/20" />
                  )}
                  <span className={i <= step ? 'text-white' : 'text-white/40'}>{s}</span>
                </motion.div>
              ))}
            </div>

            {/* Progress bar */}
            <div className="mt-6 h-1 overflow-hidden rounded-full bg-white/10">
              <motion.div
                animate={{ width: done ? '100%' : `${((step + 1) / STEPS.length) * 100}%` }}
                transition={{ duration: 0.4 }}
                className="h-full bg-gradient-to-r from-space-cosmic via-space-nebula to-space-gold"
              />
            </div>

            {/* Confetti on done */}
            {done && (
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                {Array.from({ length: 30 }).map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ x: '50%', y: '50%', opacity: 1 }}
                    animate={{
                      x: `${50 + (Math.random() - 0.5) * 100}%`,
                      y: `${50 + (Math.random() - 0.5) * 100}%`,
                      opacity: 0,
                      rotate: Math.random() * 360,
                    }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                    className="absolute h-2 w-2 rounded-sm"
                    style={{
                      background: ['#fbbf24', '#818cf8', '#c084fc', '#34d399', '#f472b6'][i % 5],
                    }}
                  />
                ))}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
