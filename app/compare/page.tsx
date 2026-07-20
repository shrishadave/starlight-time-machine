'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, X, Plus, Minus, Sparkles, Trophy } from 'lucide-react';
import { ALL_STARS, type Star } from '@/lib/stars';
import { FloatingNav } from '@/components/shared/floating-nav';
import { Footer } from '@/components/shared/footer';
import { StarField } from '@/components/shared/star-field';
import { StarOrb } from '@/components/shared/star-orb';
import { GlassCard } from '@/components/shared/glass-card';
import { cn } from '@/lib/utils';

interface Metric {
  key: keyof Star;
  label: string;
  unit: string;
  format: (v: number) => string;
  higherIsMore: boolean; // for "more/less" labels
}

const METRICS: Metric[] = [
  { key: 'distanceLightYears', label: 'Distance', unit: 'light-years', format: (v) => v.toLocaleString(), higherIsMore: true },
  { key: 'temperatureKelvin', label: 'Temperature', unit: 'K', format: (v) => v.toLocaleString(), higherIsMore: true },
  { key: 'radiusSolar', label: 'Radius', unit: 'R☉', format: (v) => v.toLocaleString(), higherIsMore: true },
  { key: 'massSolar', label: 'Mass', unit: 'M☉', format: (v) => v.toLocaleString(), higherIsMore: true },
  { key: 'luminositySolar', label: 'Luminosity', unit: 'L☉', format: (v) => v.toLocaleString(), higherIsMore: true },
  { key: 'ageBillionYears', label: 'Age', unit: 'Gyr', format: (v) => v.toLocaleString(), higherIsMore: true },
  { key: 'apparentMagnitude', label: 'Apparent mag', unit: 'mag', format: (v) => v.toString(), higherIsMore: false },
  { key: 'absoluteMagnitude', label: 'Absolute mag', unit: 'mag', format: (v) => v.toString(), higherIsMore: false },
];

function StarPicker({ value, onChange, label }: { value: Star | null; onChange: (s: Star) => void; label: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <p className="mb-3 text-xs uppercase tracking-wider text-white/40">{label}</p>
      {value ? (
        <div className="relative">
          <button
            onClick={() => setOpen(true)}
            className="glass flex w-full items-center gap-4 rounded-2xl p-5 text-left transition-all hover:border-white/20"
          >
            <span
              className="h-4 w-4 rounded-full"
              style={{ backgroundColor: value.colorHex, boxShadow: `0 0 16px ${value.colorHex}` }}
            />
            <div className="flex-1">
              <p className="font-display text-xl font-semibold text-white">{value.name}</p>
              <p className="text-xs text-white/50">{value.constellation} · {value.spectralClass}</p>
            </div>
            <span className="text-xs text-space-gold">Change</span>
          </button>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="glass flex w-full flex-col items-center justify-center gap-3 rounded-2xl border-dashed p-10 text-center transition-all hover:border-space-gold/40 hover:bg-space-gold/5"
        >
          <Plus className="h-8 w-8 text-space-gold/60" />
          <p className="text-sm text-white/60">Select a star</p>
        </button>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-strong w-full max-w-md overflow-hidden rounded-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                <p className="text-sm font-semibold text-white">Choose a star</p>
                <button onClick={() => setOpen(false)} className="text-white/40 hover:text-white"><X className="h-4 w-4" /></button>
              </div>
              <div className="max-h-[60vh] overflow-y-auto p-2">
                {ALL_STARS.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => { onChange(s); setOpen(false); }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-white/5"
                  >
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.colorHex, boxShadow: `0 0 10px ${s.colorHex}` }} />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-white">{s.name}</p>
                      <p className="text-xs text-white/50">{s.constellation} · {s.distanceLightYears} ly</p>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MetricRow({ metric, a, b }: { metric: Metric; a: Star; b: Star }) {
  const va = a[metric.key] as unknown as number;
  const vb = b[metric.key] as unknown as number;
  const max = Math.max(va, vb) || 1;
  const aPct = (va / max) * 100;
  const bPct = (vb / max) * 100;
  // For magnitude, lower is brighter
  const aWins = metric.higherIsMore ? va > vb : va < vb;

  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      {/* A side */}
      <div className="text-right">
        <div className="flex items-center justify-end gap-2">
          {aWins && <Trophy className="h-3.5 w-3.5 text-space-gold" />}
          <p className="font-display text-2xl font-semibold text-white">{metric.format(va)}</p>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
          <motion.div
            initial={{ width: 0 }}
            whileInView={{ width: `${aPct}%` }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="h-full rounded-full"
            style={{ background: `linear-gradient(to left, ${a.colorHex}, ${a.colorHex}88)` }}
          />
        </div>
      </div>

      {/* Center label */}
      <div className="flex w-32 flex-col items-center text-center">
        <p className="text-xs uppercase tracking-wider text-white/40">{metric.label}</p>
        <p className="text-[10px] text-white/30">{metric.unit}</p>
      </div>

      {/* B side */}
      <div className="text-left">
        <div className="flex items-center gap-2">
          <p className="font-display text-2xl font-semibold text-white">{metric.format(vb)}</p>
          {!aWins && <Trophy className="h-3.5 w-3.5 text-space-gold" />}
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
          <motion.div
            initial={{ width: 0 }}
            whileInView={{ width: `${bPct}%` }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="h-full rounded-full"
            style={{ background: `linear-gradient(to right, ${b.colorHex}, ${b.colorHex}88)` }}
          />
        </div>
      </div>
    </div>
  );
}

export default function ComparePage() {
  const [aId, setAId] = useState<string | null>('sirius');
  const [bId, setBId] = useState<string | null>('betelgeuse');
  const a = useMemo(() => ALL_STARS.find((s) => s.id === aId) || null, [aId]);
  const b = useMemo(() => ALL_STARS.find((s) => s.id === bId) || null, [bId]);

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-space-black">
      <FloatingNav />
      <StarField density={0.3} parallax={false} className="opacity-30" />

      <div className="relative z-10 px-6 pt-28 pb-8">
        <div className="mx-auto max-w-6xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-space-gold/20 bg-space-gold/5 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-space-gold">
              Side by Side
            </span>
            <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              <span className="text-gradient-aurora">Compare</span> the Stars
            </h1>
            <p className="mt-3 max-w-2xl text-white/60">
              Select two stars and see how their size, temperature, age, and light-travel time stack up against each other.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Pickers */}
      <div className="relative z-10 px-6 pb-12">
        <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-2">
          <StarPicker value={a} onChange={(s) => setAId(s.id)} label="Star A" />
          <StarPicker value={b} onChange={(s) => setBId(s.id)} label="Star B" />
        </div>
      </div>

      {a && b && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="relative z-10 px-6 pb-32"
        >
          <div className="mx-auto max-w-6xl">
            {/* Hero orbs */}
            <div className="relative mb-12 flex items-center justify-center gap-8 py-12">
              <div className="flex flex-col items-center gap-4">
                <StarOrb colorHex={a.colorHex} size={180} />
                <div className="text-center">
                  <p className="font-display text-2xl font-semibold text-white">{a.name}</p>
                  <p className="text-xs text-white/50">{a.spectralClass}</p>
                </div>
              </div>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                className="hidden sm:block"
              >
                <Sparkles className="h-8 w-8 text-space-gold" />
              </motion.div>
              <div className="flex flex-col items-center gap-4">
                <StarOrb colorHex={b.colorHex} size={180} />
                <div className="text-center">
                  <p className="font-display text-2xl font-semibold text-white">{b.name}</p>
                  <p className="text-xs text-white/50">{b.spectralClass}</p>
                </div>
              </div>
            </div>

            {/* Spectral type comparison */}
            <GlassCard className="mb-6 p-6" glow="purple">
              <div className="grid grid-cols-3 items-center gap-4 text-center">
                <div>
                  <p className="text-xs uppercase tracking-wider text-white/40">Spectral Type</p>
                  <p className="mt-1 font-display text-2xl font-semibold text-white">{a.spectralClass}</p>
                </div>
                <div className="text-center">
                  <p className="text-xs uppercase tracking-wider text-white/40">Color</p>
                  <div className="mt-2 flex items-center justify-center gap-2">
                    <span className="h-4 w-4 rounded-full" style={{ backgroundColor: a.colorHex, boxShadow: `0 0 12px ${a.colorHex}` }} />
                    <span className="text-xs text-white/40">vs</span>
                    <span className="h-4 w-4 rounded-full" style={{ backgroundColor: b.colorHex, boxShadow: `0 0 12px ${b.colorHex}` }} />
                  </div>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-white/40">Spectral Type</p>
                  <p className="mt-1 font-display text-2xl font-semibold text-white">{b.spectralClass}</p>
                </div>
              </div>
            </GlassCard>

            {/* Metrics */}
            <div className="space-y-3">
              {METRICS.map((m, i) => (
                <motion.div
                  key={m.key}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                >
                  <MetricRow metric={m} a={a} b={b} />
                </motion.div>
              ))}
            </div>

            {/* Light departure */}
            <GlassCard className="mt-8 p-6 text-center" glow="gold">
              <p className="text-xs uppercase tracking-wider text-space-gold">Light travel time</p>
              <div className="mt-4 grid grid-cols-3 items-center gap-4">
                <div>
                  <p className="font-display text-2xl font-semibold text-gradient-gold">
                    {a.lightDepartureYear < 0 ? Math.abs(a.lightDepartureYear) + ' BCE' : a.lightDepartureYear}
                  </p>
                  <p className="text-xs text-white/50">{a.name}</p>
                </div>
                <p className="text-sm text-white/40">vs</p>
                <div>
                  <p className="font-display text-2xl font-semibold text-gradient-gold">
                    {b.lightDepartureYear < 0 ? Math.abs(b.lightDepartureYear) + ' BCE' : b.lightDepartureYear}
                  </p>
                  <p className="text-xs text-white/50">{b.name}</p>
                </div>
              </div>
              <p className="mt-4 text-sm text-white/60">
                The light from these two stars began its journey {Math.abs(a.lightDepartureYear - b.lightDepartureYear).toLocaleString()} years apart.
              </p>
            </GlassCard>

            <div className="mt-10 flex justify-center gap-3">
              <Link href={`/star/${a.id}`}>
                <button className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
                  Explore {a.name} <ArrowRight className="h-4 w-4" />
                </button>
              </Link>
              <Link href={`/star/${b.id}`}>
                <button className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
                  Explore {b.name} <ArrowRight className="h-4 w-4" />
                </button>
              </Link>
            </div>
          </div>
        </motion.div>
      )}

      <Footer />
    </main>
  );
}
