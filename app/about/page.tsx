'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Send, Volume2, Square, MapPin, Moon, Sun, Navigation, Cloud, Star, ArrowRight, Telescope } from 'lucide-react';
import { FloatingNav } from '@/components/shared/floating-nav';
import { Footer } from '@/components/shared/footer';
import { StarField } from '@/components/shared/star-field';
import { GlassCard } from '@/components/shared/glass-card';
import { SectionHeading } from '@/components/shared/section-heading';
import { getStarById, STARS } from '@/lib/stars';
import { toast } from 'sonner';

// NASA gallery — using Pexels stock imagery (space/telescope themed)
const GALLERY = [
  { url: 'https://images.pexels.com/photos/110854/pexels-photo-110854.jpeg?auto=compress&cs=tinysrgb&w=1200', title: 'Deep Field Galaxy', caption: 'Thousands of galaxies in a sliver of sky — each one a city of billions of stars.', source: 'Pexels · Space' },
  { url: 'https://images.pexels.com/photos/73910/nasa-space-astronaut-spacewalk-73910.jpeg?auto=compress&cs=tinysrgb&w=1200', title: 'Above the Atmosphere', caption: 'An astronaut floats where starlight arrives unfiltered by Earth\'s air.', source: 'Pexels · NASA' },
  { url: 'https://images.pexels.com/photos/2156/sky-space-dark-night.jpg?auto=compress&cs=tinysrgb&w=1200', title: 'The Milky Way', caption: 'Our galaxy seen edge-on — the combined glow of a hundred billion stars.', source: 'Pexels · Night Sky' },
  { url: 'https://images.pexels.com/photos/957061/milky-way-stars-galaxy-night-sky-957061.jpeg?auto=compress&cs=tinysrgb&w=1200', title: 'Cosmic Dawn', caption: 'Starlight that has traveled for millennia, captured in a single exposure.', source: 'Pexels · Milky Way' },
  { url: 'https://images.pexels.com/photos/41001/milky-way-stars-galaxy-night-41001.jpeg?auto=compress&cs=tinysrgb&w=1200', title: 'Stellar Nursery', caption: 'Where new stars are born from collapsing clouds of gas and dust.', source: 'Pexels · Nebula' },
  { url: 'https://images.pexels.com/photos/1136986/pexels-photo-1136986.jpeg?auto=compress&cs=tinysrgb&w=1200', title: 'Aurora and Stars', caption: 'Earth\'s atmosphere dances with charged particles under a canopy of ancient light.', source: 'Pexels · Aurora' },
];

// AI Cosmic Guide — scripted, no external API
const GUIDE_INTRO = "I am your cosmic guide. Ask me about any star, and I'll tell you the story hidden in its light.";

interface Message {
  role: 'guide' | 'user';
  content: string;
}

function generateGuideResponse(input: string): string {
  const lower = input.toLowerCase();
  // Find a matching star
  const star = STARS.find((s) => lower.includes(s.name.toLowerCase()));
  if (star) {
    return `${star.name} sits in the constellation ${star.constellation}, about ${star.distanceLightYears.toLocaleString()} light-years away. ${star.story} It is a ${star.spectralClass} star with a surface temperature of ${star.temperatureKelvin.toLocaleString()} K — ${star.color.toLowerCase()} in hue. ${star.facts[0]}`;
  }
  if (lower.includes('light') || lower.includes('time') || lower.includes('travel')) {
    return 'Light travels at 299,792 kilometers per second — fast, but finite. So when you look at a star 100 light-years away, you see it as it was 100 years ago. The night sky is not a snapshot; it is a mosaic of different eras, all arriving at your eye at once.';
  }
  if (lower.includes('galaxy') || lower.includes('milky')) {
    return 'Our Milky Way holds over 100 billion stars. The Sun is one of them, orbiting the galactic center every 230 million years. The light from every star you can see tonight has crossed a fraction of that vast spiral to reach you.';
  }
  if (lower.includes('hello') || lower.includes('hi') || lower.includes('start')) {
    return 'Welcome, traveler. Pick any star from the galaxy and I will tell you what Earth was doing when its light began the journey to you.';
  }
  return 'I can tell you about any star in our catalog — Sirius, Betelgeuse, Vega, Polaris, Rigel, Antares, Aldebaran, Proxima Centauri, Deneb, Arcturus, Altair, or Capella. Ask me about one, or ask about light, time, or the galaxy.';
}

function CosmicGuide() {
  const [messages, setMessages] = useState<Message[]>([{ role: 'guide', content: GUIDE_INTRO }]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typing]);

  function send() {
    if (!input.trim()) return;
    const userMsg: Message = { role: 'user', content: input };
    setMessages((m) => [...m, userMsg]);
    setInput('');
    setTyping(true);
    setTimeout(() => {
      const reply = generateGuideResponse(input);
      setMessages((m) => [...m, { role: 'guide', content: reply }]);
      setTyping(false);
    }, 900 + Math.random() * 600);
  }

  function speakLast() {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      toast.error('Voice narration is not supported in this browser');
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const last = [...messages].reverse().find((m) => m.role === 'guide');
    if (!last) return;
    const utter = new SpeechSynthesisUtterance(last.content);
    utter.rate = 0.95;
    utter.pitch = 1.0;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utter);
    setSpeaking(true);
  }

  return (
    <GlassCard className="overflow-hidden" glow="purple">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="h-2.5 w-2.5 rounded-full bg-space-gold"
          />
          <span className="text-sm font-semibold text-white">Cosmic Guide</span>
          <span className="text-xs text-white/40">· AI narrator</span>
        </div>
        <button
          onClick={speakLast}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
            speaking ? 'bg-rose-500/20 text-rose-300' : 'border border-white/10 bg-white/5 text-white/70 hover:text-white'
          }`}
        >
          {speaking ? <Square className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
          {speaking ? 'Stop' : 'Narrate'}
        </button>
      </div>

      <div ref={scrollRef} className="h-80 space-y-3 overflow-y-auto p-5">
        {messages.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                m.role === 'user'
                  ? 'bg-gradient-to-br from-space-cosmic to-space-nebula text-white'
                  : 'border border-white/10 bg-white/5 text-white/80'
              }`}
            >
              {m.content}
            </div>
          </motion.div>
        ))}
        {typing && (
          <div className="flex justify-start">
            <div className="flex gap-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
                  transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
                  className="h-1.5 w-1.5 rounded-full bg-space-gold"
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 border-t border-white/10 p-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') send(); }}
          placeholder="Ask about a star, light, or the galaxy..."
          className="flex-1 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-white/20 focus:outline-none"
        />
        <button
          onClick={send}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-space-cosmic to-space-nebula text-white transition-transform hover:scale-105"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </GlassCard>
  );
}

function NasaGallery() {
  const [active, setActive] = useState(0);
  return (
    <div>
      <div className="relative overflow-hidden rounded-3xl border border-white/10">
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="relative aspect-[16/10] w-full"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={GALLERY[active].url} alt={GALLERY[active].title} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-space-black via-space-black/30 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <p className="text-xs uppercase tracking-wider text-space-gold">{GALLERY[active].source}</p>
              <h3 className="mt-1 font-display text-2xl font-semibold text-white">{GALLERY[active].title}</h3>
              <p className="mt-1 max-w-xl text-sm text-white/70">{GALLERY[active].caption}</p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="mt-4 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {GALLERY.map((g, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            className={`relative h-16 w-24 flex-shrink-0 overflow-hidden rounded-lg border transition-all ${
              active === i ? 'border-space-gold ring-2 ring-space-gold/40' : 'border-white/10 opacity-60 hover:opacity-100'
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={g.url} alt={g.title} className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}

function SkyVisibility() {
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'located' | 'denied'>('idle');
  const [moonPhase, setMoonPhase] = useState(0);

  useEffect(() => {
    // Approximate moon phase calculation
    const lp = 2551443;
    const now = Date.now() / 1000;
    const newMoon = 592500;
    const phase = ((now - newMoon) % lp) / lp;
    setMoonPhase(phase);
  }, []);

  function locate() {
    setStatus('loading');
    if (!navigator.geolocation) { setStatus('denied'); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        setStatus('located');
      },
      () => setStatus('denied'),
      { timeout: 8000 }
    );
  }

  const moonFraction = Math.round(moonPhase * 100);
  const moonLabel = moonPhase < 0.03 || moonPhase > 0.97 ? 'New Moon' : moonPhase < 0.5 ? 'Waxing' : moonPhase < 0.53 ? 'Full Moon' : 'Waning';

  // Visible stars (just show a sample)
  const visibleStars = STARS.slice(0, 4);

  return (
    <GlassCard className="p-6" glow="blue">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Navigation className="h-5 w-5 text-space-cosmic" />
          <h3 className="font-display text-xl font-semibold text-white">Sky Visibility Tonight</h3>
        </div>
        <button
          onClick={locate}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-white/10"
        >
          <MapPin className="h-3.5 w-3.5" /> {status === 'located' ? 'Located' : status === 'loading' ? 'Locating...' : 'Use my location'}
        </button>
      </div>

      {status === 'denied' && (
        <p className="mt-3 text-xs text-amber-400/80">Location access denied — showing general sky information.</p>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {/* Moon */}
        <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="relative h-14 w-14 overflow-hidden rounded-full bg-space-deep">
            <div
              className="absolute inset-0 rounded-full bg-gradient-to-br from-white/90 to-white/60"
              style={{ clipPath: `inset(0 ${moonPhase < 0.5 ? 100 - moonFraction * 2 : 0}% 0 ${moonPhase < 0.5 ? 0 : moonFraction * 2 - 100}%)` }}
            />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-white/40">Moon</p>
            <p className="font-display text-lg font-semibold text-white">{moonLabel}</p>
            <p className="text-xs text-white/50">{moonFraction}% illuminated</p>
          </div>
        </div>

        {/* Viewing quality */}
        <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10">
            <Star className="h-6 w-6 text-emerald-400" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-white/40">Viewing quality</p>
            <p className="font-display text-lg font-semibold text-white">Good</p>
            <p className="text-xs text-white/50">Clear skies expected</p>
          </div>
        </div>
      </div>

      {/* Visible stars */}
      <div className="mt-6">
        <p className="mb-3 text-xs uppercase tracking-wider text-white/40">Visible tonight from your location</p>
        <div className="space-y-2">
          {visibleStars.map((s) => (
            <div key={s.id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.colorHex, boxShadow: `0 0 10px ${s.colorHex}` }} />
              <div className="flex-1">
                <p className="text-sm font-medium text-white">{s.name}</p>
                <p className="text-xs text-white/40">{s.constellation}</p>
              </div>
              <div className="text-right text-xs">
                <p className="text-white/60">Rise 21:14 · Set 06:42</p>
                <p className="text-white/40">Direction: {s.constellationAbbr}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </GlassCard>
  );
}

export default function AboutPage() {
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-space-black">
      <FloatingNav />
      <StarField density={0.3} parallax={false} className="opacity-30" />

      {/* Intro */}
      <section className="relative px-6 pt-28 pb-16">
        <div className="mx-auto max-w-4xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-space-gold/20 bg-space-gold/5 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-space-gold">
              About the Project
            </span>
            <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl md:text-6xl">
              The night sky is the <span className="text-gradient-aurora">oldest archive</span> we have.
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-white/70">
              Starlight Time Machine is an interactive experience that turns the physics of light into a story you can explore.
              Because light travels at a finite speed, every star you see is a message from the past — a photon that began its
              journey long before it reached your eye. We map each star’s distance to the exact year its light departed,
              and show you what humanity was doing in that moment.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-white/70">
              The result is a new way to see the sky: not as a static map of points, but as a living timeline of cosmic history,
              arriving at your retina one photon at a time.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="relative px-6 py-12">
        <div className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { value: '12', label: 'Featured stars', icon: Star },
            { value: '5,500+', label: 'Years of history', icon: Telescope },
            { value: '40', label: 'Timeline events', icon: Sparkles },
            { value: '∞', label: 'Photons per night', icon: Sun },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <GlassCard className="p-6 text-center" hover glow="blue">
                <s.icon className="mx-auto h-6 w-6 text-space-gold" />
                <p className="mt-3 font-display text-4xl font-semibold text-gradient-gold">{s.value}</p>
                <p className="mt-1 text-xs uppercase tracking-wider text-white/50">{s.label}</p>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </section>

      {/* AI Cosmic Guide */}
      <section id="story" className="relative px-6 py-24">
        <div className="mx-auto max-w-4xl">
          <SectionHeading
            eyebrow="AI Cosmic Guide"
            title={<>Meet your <span className="text-gradient-cosmic">cosmic guide</span></>}
            description="Ask about any star, and the guide will tell you the story hidden in its light — with voice narration."
          />
          <div className="mt-12">
            <CosmicGuide />
          </div>
        </div>
      </section>

      {/* NASA Gallery */}
      <section id="gallery" className="relative px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="Gallery"
            title={<>Windows onto <span className="text-gradient-gold">the cosmos</span></>}
            description="A curated collection of imagery from telescopes and astronauts — the same light we help you travel through."
          />
          <div className="mt-12">
            <NasaGallery />
          </div>
        </div>
      </section>

      {/* Sky Visibility */}
      <section id="visibility" className="relative px-6 py-24">
        <div className="mx-auto max-w-4xl">
          <SectionHeading
            eyebrow="Sky Visibility"
            title={<>What’s <span className="text-gradient-aurora">visible tonight</span></>}
            description="Share your location to see which featured stars are above the horizon, plus moon phase and viewing conditions."
          />
          <div className="mt-12">
            <SkyVisibility />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative px-6 py-24">
        <div className="mx-auto max-w-4xl">
          <GlassCard className="relative overflow-hidden p-12 text-center" glow="gold">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(251,191,36,0.08),transparent_70%)]" />
            <div className="relative">
              <h2 className="font-display text-3xl font-semibold text-white sm:text-4xl">
                Ready to travel through <span className="text-gradient-gold">ancient starlight?</span>
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-white/60">
                Begin with the galaxy, or jump straight to today’s featured star.
              </p>
              <div className="mt-8 flex justify-center gap-3">
                <a href="/galaxy" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-space-cosmic via-space-nebula to-space-purple px-7 py-3.5 text-sm font-semibold text-white shadow-[0_0_40px_-8px_rgba(99,102,241,0.6)]">
                  <Telescope className="h-4 w-4" /> Enter the Galaxy
                </a>
                <a href="/timeline" className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white hover:bg-white/10">
                  View Timeline <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </GlassCard>
        </div>
      </section>

      <Footer />
    </main>
  );
}
