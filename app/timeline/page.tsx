'use client';

import { useRef, useState, useMemo } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { Sword, Atom, Cpu, Landmark, Rocket, Users, X } from 'lucide-react';
import { TIMELINE_EVENTS, CATEGORY_META, type TimelineEvent } from '@/lib/timeline';
import { FloatingNav } from '@/components/shared/floating-nav';
import { Footer } from '@/components/shared/footer';
import { StarField } from '@/components/shared/star-field';
import { cn } from '@/lib/utils';

const ICONS = { Sword, Atom, Cpu, Landmark, Rocket, Users } as const;

type Category = TimelineEvent['category'] | 'all';
const CATEGORIES: (TimelineEvent['category'] | 'all')[] = ['all', 'war', 'science', 'technology', 'culture', 'space', 'people'];

export default function TimelinePage() {
  const [filter, setFilter] = useState<Category>('all');
  const [selected, setSelected] = useState<TimelineEvent | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ container: scrollRef });
  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  const filtered = useMemo(() => {
    if (filter === 'all') return TIMELINE_EVENTS;
    return TIMELINE_EVENTS.filter((e) => e.category === filter);
  }, [filter]);

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-space-black">
      <FloatingNav />
      <StarField density={0.3} parallax={false} className="opacity-30" />

      {/* Header */}
      <div className="relative z-10 px-6 pt-28 pb-8">
        <div className="mx-auto max-w-6xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-space-gold/20 bg-space-gold/5 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-space-gold">
              Earth Through Time
            </span>
            <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              The <span className="text-gradient-aurora">Timeline</span> of Earth
            </h1>
            <p className="mt-3 max-w-2xl text-white/60">
              Every star’s light departed in a specific year. Here is what humanity was doing as those photons began their journey across the cosmos.
            </p>
          </motion.div>

          {/* Filters */}
          <div className="mt-8 flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = filter === cat;
              const meta = cat === 'all' ? null : CATEGORY_META[cat];
              const Icon = cat === 'all' ? Atom : ICONS[meta!.icon as keyof typeof ICONS];
              return (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all',
                    active
                      ? 'border-white/30 bg-white/10 text-white'
                      : 'border-white/10 bg-white/5 text-white/60 hover:bg-white/10 hover:text-white'
                  )}
                >
                  {meta && <span className="h-2 w-2 rounded-full" style={{ backgroundColor: meta.color }} />}
                  {cat === 'all' ? 'All events' : meta!.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div ref={scrollRef} className="relative z-10 mx-auto max-w-6xl px-6 pb-32" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
        <div className="relative">
          {/* Vertical line - base */}
          <div className="absolute left-[20px] top-0 h-full w-px bg-white/10 sm:left-1/2 sm:-translate-x-1/2">
            {/* Animated gradient line */}
            <motion.div
              style={{ scaleY: lineScale, transformOrigin: 'top' }}
              className="h-full w-full bg-gradient-to-b from-space-cosmic via-space-nebula to-space-gold"
            />
            {/* Light beam following scroll */}
            <motion.div
              style={{ top: useTransform(scrollYProgress, [0, 1], ['0%', '100%']) }}
              className="absolute left-1/2 h-24 w-px -translate-x-1/2 -translate-y-1/2"
            >
              <div className="h-full w-full bg-gradient-to-b from-transparent via-white to-transparent" style={{ filter: 'blur(3px)', opacity: 0.6 }} />
            </motion.div>
          </div>

          {/* Progress indicator */}
          <div className="pointer-events-none sticky top-0 z-20 -mb-px h-px">
            <motion.div
              style={{ scaleX: scrollYProgress }}
              className="h-0.5 origin-left bg-gradient-to-r from-space-gold via-space-nebula to-space-cosmic"
            />
          </div>

          {/* Events */}
          <div className="space-y-8 py-8">
            {filtered.map((evt, i) => {
              const meta = CATEGORY_META[evt.category];
              const Icon = ICONS[meta.icon as keyof typeof ICONS];
              const isLeft = i % 2 === 0;
              return (
                <motion.div
                  key={evt.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-100px' }}
                  transition={{ duration: 0.5 }}
                  className={cn('relative pl-12 sm:pl-0', isLeft ? 'sm:pr-[55%]' : 'sm:pl-[55%]')}
                >
                  {/* Node */}
                  <div className="absolute left-[12px] top-2 z-10 flex h-5 w-5 items-center justify-center rounded-full border-2 border-space-black bg-gradient-to-br from-space-cosmic to-space-nebula sm:left-1/2 sm:-translate-x-1/2">
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  </div>

                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    onClick={() => setSelected(evt)}
                    className="glass cursor-pointer rounded-2xl p-5 transition-all hover:border-white/20"
                    style={{ borderLeft: `2px solid ${meta.color}` }}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4" style={{ color: meta.color }} />
                      <span className="text-[10px] uppercase tracking-wider" style={{ color: meta.color }}>{meta.label}</span>
                      <span className="ml-auto font-mono text-xs text-white/40">{evt.region}</span>
                    </div>
                    <p className="mt-2 font-display text-2xl font-semibold text-gradient-gold">
                      {evt.year < 0 ? Math.abs(evt.year) + ' BCE' : evt.year + ' CE'}
                    </p>
                    <h3 className="mt-1 text-base font-semibold text-white">{evt.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/60">{evt.description}</p>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Detail modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-strong w-full max-w-lg overflow-hidden rounded-3xl"
            >
              <div
                className="h-2"
                style={{ background: CATEGORY_META[selected.category].color }}
              />
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-wider" style={{ color: CATEGORY_META[selected.category].color }}>
                      {CATEGORY_META[selected.category].label}
                    </p>
                    <p className="mt-2 font-display text-4xl font-semibold text-gradient-gold">
                      {selected.year < 0 ? Math.abs(selected.year) + ' BCE' : selected.year + ' CE'}
                    </p>
                  </div>
                  <button onClick={() => setSelected(null)} className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20">
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <h3 className="mt-4 font-display text-2xl font-semibold text-white">{selected.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/70">{selected.description}</p>
                <p className="mt-4 text-xs text-white/40">Region: {selected.region}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </main>
  );
}
