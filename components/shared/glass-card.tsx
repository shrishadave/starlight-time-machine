'use client';

import { motion } from 'framer-motion';
import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  glow?: 'blue' | 'gold' | 'purple' | 'none';
  delay?: number;
}

export function GlassCard({ children, className, hover = false, glow = 'none', delay = 0 }: GlassCardProps) {
  const glowClass = {
    blue: 'hover:shadow-[0_0_40px_-8px_rgba(59,130,246,0.4)]',
    gold: 'hover:shadow-[0_0_40px_-8px_rgba(251,191,36,0.4)]',
    purple: 'hover:shadow-[0_0_40px_-8px_rgba(168,85,247,0.4)]',
    none: '',
  }[glow];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'glass rounded-2xl transition-all duration-500',
        hover && `hover:border-white/20 ${glowClass}`,
        className
      )}
    >
      {children}
    </motion.div>
  );
}
