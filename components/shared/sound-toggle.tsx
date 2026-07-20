'use client';

import { motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { useSound } from '@/hooks/use-sound';

export function SoundToggle() {
  const { muted, toggleMute, play } = useSound();

  return (
    <button
      onClick={() => {
        toggleMute();
        if (muted) setTimeout(() => play('click'), 50);
      }}
      className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/60 transition-all hover:border-white/20 hover:bg-white/10 hover:text-white"
      aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
      title={muted ? 'Unmute sounds' : 'Mute sounds'}
    >
      <motion.span whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
        {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
      </motion.span>
    </button>
  );
}
