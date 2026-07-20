'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState, useMemo, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { ArrowLeft, Heart, Share2, Download, Sparkles, Clock, Thermometer, Gauge, Sun, Zap, Calendar, Star as StarIcon, ArrowRight, Telescope } from 'lucide-react';
import { getStarById, ALL_STARS, type Star } from '@/lib/stars';
import { exportStarPdf } from '@/lib/export-pdf';
import { TIMELINE_EVENTS, CATEGORY_META } from '@/lib/timeline';
import { FloatingNav } from '@/components/shared/floating-nav';
import { Footer } from '@/components/shared/footer';
import { StarField } from '@/components/shared/star-field';
import { StarOrb } from '@/components/shared/star-orb';
import { JourneyLoader } from '@/components/shared/journey-loader';
import { GlassCard } from '@/components/shared/glass-card';
import { AnimatedCounter } from '@/components/shared/animated-counter';
import { PdfExportModal } from '@/components/shared/pdf-export-modal';
import { useFavorites } from '@/components/providers/favorites-provider';
import { useSound } from '@/hooks/use-sound';
import { toast } from 'sonner';

export default function StarDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const star = useMemo(() => getStarById(id), [id]);
  const { isFavorite, toggleFavorite, recordView } = useFavorites();
  const [journeying, setJourneying] = useState(true);
  const [exporting, setExporting] = useState(false);
  const { play } = useSound();

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  useEffect(() => {
    if (star) recordView(star.id);
  }, [star, recordView]);

  if (!star) {
    return (
      <main className="relative min-h-screen bg-space-black">
        <FloatingNav />
        <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
          <StarIcon className="h-12 w-12 text-white/30" />
          <h1 className="mt-4 font-display text-2xl text-white">Star not found</h1>
          <Link href="/galaxy" className="mt-6 text-space-gold hover:underline">Return to the galaxy</Link>
        </div>
      </main>
    );
  }

  const isFav = isFavorite(star.id);

  const relevantEvents = useMemo(() => {
    const year = star.lightDepartureYear;
    return TIMELINE_EVENTS
      .map((e) => ({ ...e, delta: Math.abs(e.year - year) }))
      .sort((a, b) => a.delta - b.delta)
      .slice(0, 4)
      .sort((a, b) => a.year - b.year);
  }, [star]);

  function handleShare() {
    const url = window.location.href;
    navigator.clipboard?.writeText(url).then(() => { toast.success('Journey link copied to clipboard'); play('success'); });
  }

  async function handleExport() {
    play('click');
    setExporting(true);
    try {
      await exportStarPdf(star!);
    } catch {
      toast.error('Failed to export PDF');
    }
  }

  function handleExportModalComplete() {
    setExporting(false);
    toast.success('PDF exported successfully');
    play('success');
  }

  function handleFavorite() {
    toggleFavorite(star!.id);
    play('click');
  }

  const stats = [
    { icon: Clock, label: 'Distance', value: star.distanceLightYears, unit: 'light-years', color: 'text-space-cosmic', format: (v: number) => v.toLocaleString() },
    { icon: Thermometer, label: 'Temperature', value: star.temperatureKelvin, unit: 'kelvin', color: 'text-rose-400', format: (v: number) => v.toLocaleString() },
    { icon: Gauge, label: 'Radius', value: star.radiusSolar, unit: 'solar radii', color: 'text-space-nebula', format: (v: number) => v.toLocaleString() },
    { icon: Sun, label: 'Mass', value: star.massSolar, unit: 'solar masses', color: 'text-space-gold', format: (v: number) => v.toLocaleString() },
    { icon: Zap, label: 'Luminosity', value: star.luminositySolar, unit: 'solar luminosities', color: 'text-amber-400', format: (v: number) => v.toLocaleString() },
    { icon: Calendar, label: 'Age', value: star.ageBillionYears, unit: 'billion years', color: 'text-space-cyan', format: (v: number) => v.toLocaleString() },
    { icon: StarIcon, label: 'Apparent mag', value: star.apparentMagnitude, unit: 'magnitude', color: 'text-violet-400', format: (v: number) => v.toString() },
    { icon: Telescope, label: 'Absolute mag', value: star.absoluteMagnitude, unit: 'magnitude', color: 'text-indigo-400', format: (v: number) => v.toString() },
  ];

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-space-black">
      <FloatingNav />
      <StarField density={0.4} className="opacity-50" />

      <JourneyLoader
        active={journeying}
        onComplete={() => setJourneying(false)}
        starName={star.name}
        distance={star.distanceLightYears}
      />

      <PdfExportModal active={exporting} onComplete={handleExportModalComplete} />

      <AnimatePresence>
        {!journeying && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
          >
            {/* HERO with parallax */}
            <section ref={heroRef} className="relative px-6 pt-28 pb-12 overflow-hidden">
              {/* Parallax glow background */}
              <motion.div
                style={{ y: heroY, scale: heroScale, opacity: heroOpacity }}
                className="pointer-events-none absolute inset-0"
              >
                <div
                  className="absolute inset-0"
                  style={{ background: `radial-gradient(ellipse at 70% 30%, ${star.colorHex}25, transparent 60%)` }}
                />
                <div
                  className="absolute inset-0"
                  style={{ background: `radial-gradient(ellipse at 30% 70%, ${star.colorHex}15, transparent 50%)` }}
                />
              </motion.div>

              <div className="relative mx-auto max-w-6xl">
                <Link href="/galaxy" className="mb-6 inline-flex items-center gap-2 text-sm text-white/50 hover:text-white transition-colors">
                  <ArrowLeft className="h-4 w-4" /> Back to galaxy
                </Link>

                <div className="grid items-center gap-8 lg:grid-cols-2">
                  <div>
                    <motion.span
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="inline-flex items-center gap-2 rounded-full border border-space-gold/20 bg-space-gold/5 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-space-gold"
                    >
                      <Sparkles className="h-3 w-3" /> {star.constellation}
                    </motion.span>
                    <motion.h1
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                      className="mt-4 font-display text-5xl font-semibold tracking-tight text-white sm:text-6xl md:text-7xl"
                    >
                      {star.name}
                    </motion.h1>
                    <motion.p
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="mt-3 font-mono text-sm text-white/50"
                    >
                      {star.designation} · {star.spectralClass} · {star.color}
                    </motion.p>
                    <motion.p
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                      className="mt-6 max-w-lg text-lg leading-relaxed text-white/70"
                    >
                      {star.story}
                    </motion.p>

                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                      className="mt-8 flex flex-wrap gap-3"
                    >
                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={handleFavorite}
                        className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all ${
                          isFav
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
                            : 'border border-white/15 bg-white/5 text-white hover:bg-white/10'
                        }`}
                      >
                        <motion.span animate={isFav ? { scale: [1, 1.3, 1] } : {}}>
                          <Heart className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} />
                        </motion.span>
                        {isFav ? 'Favorited' : 'Add to favorites'}
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={handleShare}
                        className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
                      >
                        <Share2 className="h-4 w-4" /> Share journey
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={handleExport}
                        className="inline-flex items-center gap-2 rounded-full border border-space-gold/30 bg-space-gold/5 px-5 py-2.5 text-sm font-semibold text-space-gold hover:bg-space-gold/10"
                      >
                        <Download className="h-4 w-4" /> Export PDF
                      </motion.button>
                    </motion.div>
                  </div>

                  {/* Star orb with floating animation */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1, delay: 0.3 }}
                    className="flex justify-center"
                  >
                    <motion.div
                      animate={{ y: [0, -15, 0] }}
                      transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <StarOrb colorHex={star.colorHex} size={400} />
                    </motion.div>
                  </motion.div>
                </div>
              </div>
            </section>

            {/* LIGHT TRAVEL TIME */}
            <section className="relative px-6 py-12">
              <div className="mx-auto max-w-6xl">
                <GlassCard className="relative overflow-hidden p-8" glow="gold">
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(251,191,36,0.08),transparent_70%)]" />
                  <div className="relative grid items-center gap-6 md:grid-cols-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-space-gold">Light departed in</p>
                      <p className="mt-2 font-display text-5xl font-semibold text-gradient-gold">
                        {star.lightDepartureYear < 0 ? Math.abs(star.lightDepartureYear) + ' BCE' : star.lightDepartureYear + ' CE'}
                      </p>
                    </div>
                    <div className="flex items-center justify-center">
                      <motion.div
                        animate={{ x: [0, 8, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="flex items-center gap-3"
                      >
                        <div className="h-px w-16 bg-gradient-to-r from-transparent to-space-gold" />
                        <Sparkles className="h-5 w-5 text-space-gold" />
                        <div className="h-px w-16 bg-gradient-to-l from-transparent to-space-gold" />
                      </motion.div>
                    </div>
                    <div className="md:text-right">
                      <p className="text-xs uppercase tracking-[0.2em] text-space-gold">Arriving now</p>
                      <p className="mt-2 font-display text-5xl font-semibold text-white">2026</p>
                    </div>
                  </div>
                  <p className="relative mt-6 text-center text-sm text-white/60">
                    The photons reaching your eye tonight have been traveling for <AnimatedCounter value={star.distanceLightYears} className="text-space-gold font-semibold" /> years.
                  </p>
                </GlassCard>
              </div>
            </section>

            {/* STATISTICS with animated counters */}
            <section className="relative px-6 py-12">
              <div className="mx-auto max-w-6xl">
                <h2 className="mb-8 font-display text-3xl font-semibold text-white">Stellar profile</h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {stats.map((stat, i) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.05 }}
                      whileHover={{ scale: 1.03 }}
                    >
                      <GlassCard hover glow="blue" className="h-full p-5">
                        <div className="flex items-center gap-2">
                          <stat.icon className={`h-4 w-4 ${stat.color}`} />
                          <span className="text-[11px] uppercase tracking-wider text-white/40">{stat.label}</span>
                        </div>
                        <p className="mt-3 font-display text-2xl font-semibold text-white">
                          <AnimatedCounter value={stat.value} format={stat.format} />
                        </p>
                        <p className="text-xs text-white/50">{stat.unit}</p>
                      </GlassCard>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>

            {/* FACTS */}
            <section className="relative px-6 py-12">
              <div className="mx-auto max-w-6xl">
                <h2 className="mb-8 font-display text-3xl font-semibold text-white">Interesting facts</h2>
                <div className="grid gap-4 md:grid-cols-2">
                  {star.facts.map((fact, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: i % 2 ? 20 : -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 }}
                      whileHover={{ scale: 1.02 }}
                    >
                      <GlassCard className="flex h-full items-start gap-4 p-6" hover glow="purple">
                        <span className="font-display text-3xl font-semibold text-gradient-gold">{String(i + 1).padStart(2, '0')}</span>
                        <p className="text-sm leading-relaxed text-white/70">{fact}</p>
                      </GlassCard>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>

            {/* EARTH TIMELINE */}
            <section className="relative px-6 py-12">
              <div className="mx-auto max-w-6xl">
                <div className="mb-8 flex items-end justify-between">
                  <div>
                    <h2 className="font-display text-3xl font-semibold text-white">Earth, when the light left</h2>
                    <p className="mt-2 text-white/60">What was happening on our planet in {star.lightDepartureYear < 0 ? Math.abs(star.lightDepartureYear) + ' BCE' : star.lightDepartureYear + ' CE'}?</p>
                  </div>
                  <Link href="/timeline" className="hidden items-center gap-1 text-sm text-space-gold hover:underline sm:flex">
                    Full timeline <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {relevantEvents.map((evt, i) => {
                    const meta = CATEGORY_META[evt.category];
                    return (
                      <motion.div
                        key={evt.id}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.08 }}
                        whileHover={{ scale: 1.03 }}
                      >
                        <GlassCard className="h-full p-5" hover glow="blue">
                          <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: meta.color }} />
                            <span className="text-[10px] uppercase tracking-wider" style={{ color: meta.color }}>{meta.label}</span>
                          </div>
                          <p className="mt-3 font-mono text-xs text-white/40">{evt.year < 0 ? Math.abs(evt.year) + ' BCE' : evt.year + ' CE'}</p>
                          <h4 className="mt-1 text-sm font-semibold text-white">{evt.title}</h4>
                          <p className="mt-2 text-xs leading-relaxed text-white/50">{evt.description}</p>
                        </GlassCard>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* RELATED STARS */}
            <section className="relative px-6 py-12">
              <div className="mx-auto max-w-6xl">
                <h2 className="mb-8 font-display text-3xl font-semibold text-white">Continue the journey</h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {ALL_STARS.filter((s) => s.id !== star.id).slice(0, 4).map((s, i) => (
                    <Link key={s.id} href={`/star/${s.id}`}>
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.05 }}
                        whileHover={{ scale: 1.03 }}
                        className="group glass h-full rounded-2xl p-5 transition-all hover:border-white/20"
                      >
                        <div className="flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.colorHex, boxShadow: `0 0 10px ${s.colorHex}` }} />
                          <span className="text-xs uppercase tracking-wider text-white/40">{s.constellation}</span>
                        </div>
                        <h4 className="mt-3 font-display text-xl font-semibold text-white">{s.name}</h4>
                        <p className="mt-1 text-xs text-white/50">{s.distanceLightYears} ly · light from {s.lightDepartureYear < 0 ? Math.abs(s.lightDepartureYear) + ' BCE' : s.lightDepartureYear}</p>
                      </motion.div>
                    </Link>
                  ))}
                </div>
              </div>
            </section>

            <Footer />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
