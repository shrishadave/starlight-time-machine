'use client';

import Link from 'next/link';
import { motion, useScroll, useTransform, useMotionValue, useSpring } from 'framer-motion';
import { useRef, useEffect } from 'react';
import { ArrowRight, Sparkles, Telescope, Star, Clock, Globe2, Rocket, Atom, Users, Landmark, Cpu, Sword } from 'lucide-react';
import { StarField } from '@/components/shared/star-field';
import { GalaxyScene } from '@/components/shared/galaxy-scene';
import { FloatingNav } from '@/components/shared/floating-nav';
import { Footer } from '@/components/shared/footer';
import { GlassCard } from '@/components/shared/glass-card';
import { SectionHeading } from '@/components/shared/section-heading';
import { ALL_STARS, getFeaturedStar } from '@/lib/stars';
import { TIMELINE_EVENTS } from '@/lib/timeline';
import { useSound } from '@/hooks/use-sound';

export default function LandingPage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const featured = getFeaturedStar();
  const { play } = useSound();

  // Mouse parallax
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 50, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 50, damping: 20 });
  const heroTextX = useTransform(springX, [-1, 1], [-20, 20]);
  const heroTextY = useTransform(springY, [-1, 1], [-10, 10]);
  const planetX = useTransform(springX, [-1, 1], [30, -30]);
  const planetY = useTransform(springY, [-1, 1], [20, -20]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouseX.set((e.clientX / window.innerWidth - 0.5) * 2);
      mouseY.set((e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, [mouseX, mouseY]);

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-space-black">
      <FloatingNav />

      {/* HERO */}
      <section ref={heroRef} className="relative h-screen w-full overflow-hidden">
        {/* 3D galaxy background */}
        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="absolute inset-0">
          <GalaxyScene />
        </motion.div>

        {/* Floating planet */}
        <motion.div
          style={{ x: planetX, y: planetY }}
          className="pointer-events-none absolute right-[10%] top-[15%] z-[1]"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 120, repeat: Infinity, ease: 'linear' }}
            className="relative h-32 w-32 rounded-full bg-gradient-to-br from-space-cosmic/40 via-space-nebula/30 to-space-purple/20"
            style={{ boxShadow: '0 0 80px -10px rgba(99,102,241,0.3), inset -15px -15px 40px rgba(0,0,0,0.6)' }}
          >
            <div className="absolute inset-0 rounded-full opacity-30" style={{ background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.4), transparent 50%)' }} />
          </motion.div>
        </motion.div>

        {/* Smaller moon */}
        <motion.div
          style={{ x: useTransform(springX, [-1, 1], [-40, 40]), y: useTransform(springY, [-1, 1], [-25, 25]) }}
          className="pointer-events-none absolute left-[8%] bottom-[20%] z-[1]"
        >
          <motion.div
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="h-16 w-16 rounded-full bg-gradient-to-br from-space-gold/30 to-amber-700/20"
            style={{ boxShadow: '0 0 40px -5px rgba(251,191,36,0.2)' }}
          />
        </motion.div>

        {/* Parallax starfield overlay */}
        <StarField density={0.6} className="z-[1]" />

        {/* Gradient vignette */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-space-black/40 via-transparent to-space-black z-[2]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#050816_85%)] z-[2]" />

        {/* Hero content with mouse parallax */}
        <motion.div
          style={{ opacity: heroOpacity, x: heroTextX, y: heroTextY }}
          className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 backdrop-blur-md"
          >
            <motion.span
              animate={{ scale: [1, 1.3, 1], opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Sparkles className="h-3.5 w-3.5 text-space-gold" />
            </motion.span>
            <span className="text-xs font-medium tracking-wide text-white/80">An interactive cosmic journey</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-5xl font-semibold leading-[1.05] tracking-tight text-white sm:text-7xl md:text-8xl"
          >
            Travel Through
            <br />
            <motion.span
              className="text-gradient-aurora inline-block"
              animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
              transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
              style={{ backgroundSize: '200% 200%' }}
            >
              Ancient Starlight
            </motion.span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.8 }}
            className="mt-6 max-w-2xl text-base text-white/60 sm:text-lg md:text-xl"
          >
            Every photon reaching Earth today began its journey hundreds or thousands of years ago.
            Discover the history hidden inside the night sky.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 1.1 }}
            className="mt-10 flex flex-col items-center gap-3 sm:flex-row"
          >
            <Link href="/galaxy">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => play('click')}
                className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-space-cosmic via-space-nebula to-space-purple px-7 py-3.5 text-sm font-semibold text-white shadow-[0_0_40px_-8px_rgba(99,102,241,0.6)] transition-all"
              >
                <span className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                <Telescope className="relative h-4 w-4" />
                <span className="relative">Begin Journey</span>
                <ArrowRight className="relative h-4 w-4 transition-transform group-hover:translate-x-1" />
              </motion.button>
            </Link>
            <Link href="/galaxy">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => play('click')}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-all hover:border-white/30 hover:bg-white/10"
              >
                <Star className="h-4 w-4 text-space-gold" />
                Explore Galaxy
              </motion.button>
            </Link>
            <Link href={`/star/${featured.id}`}>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => play('click')}
                className="inline-flex items-center gap-2 rounded-full border border-space-gold/30 bg-space-gold/5 px-7 py-3.5 text-sm font-semibold text-space-gold backdrop-blur-md transition-all hover:border-space-gold/50 hover:bg-space-gold/10"
              >
                <Sparkles className="h-4 w-4" />
                Today's Featured Star
              </motion.button>
            </Link>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="flex flex-col items-center gap-2 text-white/40"
          >
            <span className="text-[10px] uppercase tracking-[0.3em]">Scroll</span>
            <div className="h-8 w-px bg-gradient-to-b from-white/40 to-transparent" />
          </motion.div>
        </motion.div>
      </section>

      {/* CONCEPT SECTION */}
      <section className="relative px-6 py-32">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="The Concept"
            title={<>Light is a <span className="text-gradient-gold">time machine</span></>}
            description="Because light travels at a finite speed, looking out into space is looking back in time. The farther away a star, the older the light. Starlight Time Machine turns that physics into a story you can explore."
          />

          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {[
              { icon: Telescope, title: 'Look up', text: 'Choose any star in the sky. Each one is a window into a different moment in history.', color: 'text-space-cosmic' },
              { icon: Clock, title: 'Travel back', text: 'The light you see left the star long ago — sometimes before recorded history began.', color: 'text-space-nebula' },
              { icon: Globe2, title: 'Arrive on Earth', text: 'See what was happening on our planet in the exact year those photons began their journey.', color: 'text-space-gold' },
            ].map((step, i) => (
              <GlassCard key={step.title} delay={i * 0.1} hover glow="blue" className="p-8">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 + 0.2, type: 'spring' }}
                  className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5"
                >
                  <step.icon className={`h-6 w-6 ${step.color}`} />
                </motion.div>
                <div className="mb-2 font-mono text-xs text-white/40">Step 0{i + 1}</div>
                <h3 className="font-display text-xl font-semibold text-white">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{step.text}</p>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED STARS */}
      <section className="relative px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="Featured Stars"
            title={<>Stars as <span className="text-gradient-cosmic">portals</span> through time</>}
            description="Each star carries light from a different era of human history. Tap one to begin the journey."
          />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {ALL_STARS.slice(0, 6).map((star, i) => (
              <Link key={star.id} href={`/star/${star.id}`}>
                <GlassCard delay={i * 0.08} hover glow="purple" className="group h-full p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <motion.div
                        animate={{ scale: [1, 1.15, 1], opacity: [0.7, 1, 0.7] }}
                        transition={{ duration: 3, repeat: Infinity, delay: i * 0.3 }}
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: star.colorHex, boxShadow: `0 0 16px ${star.colorHex}` }}
                      />
                      <span className="text-xs uppercase tracking-wider text-white/40">{star.constellation}</span>
                    </div>
                    <ArrowRight className="h-4 w-4 text-white/30 transition-transform group-hover:translate-x-1 group-hover:text-white" />
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-semibold text-white">{star.name}</h3>
                  <p className="mt-1 font-mono text-xs text-white/40">{star.spectralClass} · {star.temperatureKelvin.toLocaleString()} K</p>
                  <div className="mt-5 flex items-baseline gap-2 border-t border-white/10 pt-4">
                    <span className="font-display text-3xl font-semibold text-gradient-gold">
                      {star.distanceLightYears.toLocaleString()}
                    </span>
                    <span className="text-xs text-white/50">light-years</span>
                  </div>
                  <p className="mt-2 text-xs text-white/50">
                    Light departed in <span className="text-white/80">{star.lightDepartureYear < 0 ? Math.abs(star.lightDepartureYear) + ' BCE' : star.lightDepartureYear + ' CE'}</span>
                  </p>
                </GlassCard>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* TIMELINE PREVIEW */}
      <section className="relative px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="Earth Timeline"
            title={<>What was Earth doing <span className="text-gradient-gold">back then?</span></>}
            description="When the light from a distant star finally arrives, we show you what was happening on Earth in the year it left."
          />
          <div className="mt-14 flex flex-wrap justify-center gap-3">
            {[
              { icon: Sword, label: 'Wars', color: 'text-rose-400' },
              { icon: Atom, label: 'Science', color: 'text-cyan-400' },
              { icon: Cpu, label: 'Technology', color: 'text-indigo-400' },
              { icon: Landmark, label: 'Culture', color: 'text-amber-400' },
              { icon: Rocket, label: 'Space', color: 'text-violet-400' },
              { icon: Users, label: 'People', color: 'text-emerald-400' },
            ].map((cat, i) => (
              <motion.div
                key={cat.label}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ scale: 1.05 }}
                className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2"
              >
                <cat.icon className={`h-4 w-4 ${cat.color}`} />
                <span className="text-sm text-white/70">{cat.label}</span>
              </motion.div>
            ))}
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TIMELINE_EVENTS.slice(-4).map((evt, i) => (
              <GlassCard key={evt.id} delay={i * 0.1} className="p-5">
                <p className="font-mono text-xs text-space-gold">{evt.year < 0 ? Math.abs(evt.year) + ' BCE' : evt.year + ' CE'}</p>
                <h4 className="mt-2 text-sm font-semibold text-white">{evt.title}</h4>
                <p className="mt-1 text-xs text-white/50">{evt.region}</p>
              </GlassCard>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link href="/timeline">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-all hover:border-white/30"
              >
                Explore full timeline <ArrowRight className="h-4 w-4" />
              </motion.button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative px-6 py-32">
        <div className="mx-auto max-w-4xl">
          <GlassCard className="relative overflow-hidden p-12 text-center" glow="gold">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(251,191,36,0.08),transparent_70%)]" />
            <div className="relative">
              <motion.div
                animate={{ scale: [1, 1.1, 1], opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="inline-block"
              >
                <Star className="h-10 w-10 text-space-gold" />
              </motion.div>
              <h2 className="mt-6 font-display text-3xl font-semibold text-white sm:text-4xl">
                The night sky is the oldest <span className="text-gradient-gold">archive</span> we have.
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-white/60">
                Every clear night, photons that began their journey before you were born land on your retina.
                Starlight Time Machine lets you read them.
              </p>
              <Link href="/galaxy">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="mt-8 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-space-gold to-amber-500 px-8 py-3.5 text-sm font-semibold text-space-black shadow-[0_0_40px_-8px_rgba(251,191,36,0.6)]"
                >
                  <Telescope className="h-4 w-4" /> Enter the Galaxy
                </motion.button>
              </Link>
            </div>
          </GlassCard>
        </div>
      </section>

      <Footer />
    </main>
  );
}
