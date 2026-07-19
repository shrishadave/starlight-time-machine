'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface StarOrbProps {
  colorHex: string;
  size?: number;
  className?: string;
  pulse?: boolean;
}

/**
 * A pure-CSS glowing star orb with corona, used as a hero visualization
 * for stars (avoids loading a second WebGL context).
 */
export function StarOrb({ colorHex, size = 320, className, pulse = true }: StarOrbProps) {
  return (
    <div
      className={cn('relative flex items-center justify-center', className)}
      style={{ width: size, height: size }}
    >
      {/* Outer corona */}
      <motion.div
        animate={pulse ? { scale: [1, 1.08, 1], opacity: [0.5, 0.7, 0.5] } : {}}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute rounded-full"
        style={{
          width: size,
          height: size,
          background: `radial-gradient(circle, ${colorHex}55 0%, ${colorHex}22 30%, transparent 70%)`,
          filter: 'blur(20px)',
        }}
      />
      {/* Mid corona */}
      <motion.div
        animate={pulse ? { scale: [1, 1.12, 1], opacity: [0.7, 1, 0.7] } : {}}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute rounded-full"
        style={{
          width: size * 0.7,
          height: size * 0.7,
          background: `radial-gradient(circle, ${colorHex}88 0%, ${colorHex}44 40%, transparent 75%)`,
          filter: 'blur(12px)',
        }}
      />
      {/* Core */}
      <motion.div
        animate={pulse ? { scale: [1, 1.04, 1] } : {}}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className="relative rounded-full"
        style={{
          width: size * 0.42,
          height: size * 0.42,
          background: `radial-gradient(circle at 35% 35%, #ffffff 0%, ${colorHex} 40%, ${colorHex}cc 70%, ${colorHex}66 100%)`,
          boxShadow: `0 0 ${size * 0.3}px ${colorHex}, 0 0 ${size * 0.6}px ${colorHex}88, inset 0 0 ${size * 0.2}px #ffffff66`,
        }}
      />
      {/* Light rays */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
        className="absolute"
        style={{ width: size * 1.4, height: size * 1.4 }}
      >
        {[0, 45, 90, 135].map((deg) => (
          <div
            key={deg}
            className="absolute left-1/2 top-1/2 origin-center"
            style={{
              width: 2,
              height: size * 1.4,
              transform: `translate(-50%, -50%) rotate(${deg}deg)`,
              background: `linear-gradient(to bottom, transparent, ${colorHex}44, transparent)`,
            }}
          />
        ))}
      </motion.div>
    </div>
  );
}
