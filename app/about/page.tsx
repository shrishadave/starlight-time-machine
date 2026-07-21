'use client';

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Send, Volume2, Square, MapPin, Moon, Sun, Navigation, Cloud, Star as StarIcon, ArrowRight, Telescope, Image as ImageIcon, Maximize2, X, ChevronLeft, ChevronRight, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { FloatingNav } from '@/components/shared/floating-nav';
import { Footer } from '@/components/shared/footer';
import { StarField } from '@/components/shared/star-field';
import { GlassCard } from '@/components/shared/glass-card';
import { SectionHeading } from '@/components/shared/section-heading';
import { getStarById, ALL_STARS, type Star } from '@/lib/stars';
import { toast } from 'sonner';

// NASA gallery — using Pexels stock imagery (space/telescope themed)
const GALLERY = [
  { url: 'https://images.pexels.com/photos/110854/pexels-photo-110854.jpeg?auto=compress&cs=tinysrgb&w=1200', title: 'Deep Field Galaxy', caption: 'Thousands of galaxies in a sliver of sky — each one a city of billions of stars.', source: 'Pexels · Space', credit: 'Pexels Stock Photography' },
  { url: 'https://images.pexels.com/photos/1252890/pexels-photo-1252890.jpeg?auto=compress&cs=tinysrgb&w=1200', title: 'Above the Atmosphere', caption: 'An astronaut floats where starlight arrives unfiltered by Earth\'s air.', source: 'Pexels · NASA', credit: 'Pexels / NASA Archive' },
  { url: 'https://images.pexels.com/photos/16880957/pexels-photo-16880957.jpeg?auto=compress&cs=tinysrgb&w=1200', title: 'The Milky Way', caption: 'Our galaxy seen edge-on — the combined glow of a hundred billion stars.', source: 'Pexels · Night Sky', credit: 'Pexels Stock Photography' },
  { url: 'https://images.pexels.com/photos/18090081/pexels-photo-18090081.jpeg?auto=compress&cs=tinysrgb&w=1200', title: 'Cosmic Dawn', caption: 'Starlight that has traveled for millennia, captured in a single exposure.', source: 'Pexels · Milky Way', credit: 'Pexels Stock Photography' },
  { url: 'https://images.pexels.com/photos/26384108/pexels-photo-26384108.jpeg?auto=compress&cs=tinysrgb&w=1200', title: 'Stellar Nursery', caption: 'Where new stars are born from collapsing clouds of gas and dust.', source: 'Pexels · Nebula', credit: 'Pexels Stock Photography' },
  { url: 'https://images.pexels.com/photos/998649/pexels-photo-998649.jpeg?auto=compress&cs=tinysrgb&w=1200', title: 'Aurora and Stars', caption: 'Earth\'s atmosphere dances with charged particles under a canopy of ancient light.', source: 'Pexels · Aurora', credit: 'Pexels Stock Photography' },
];

// AI Cosmic Guide — scripted, no external API
const GUIDE_INTRO = "I am your cosmic guide. Ask me about any star, and I'll tell you the story hidden in its light.";

function formatYear(year: number): string {
  return year < 0 ? Math.abs(year) + ' BCE' : year + ' CE';
}

function findStarsInQuery(lower: string): Star[] {
  return ALL_STARS.filter((s) => lower.includes(s.name.toLowerCase()))
    .filter((s, i, arr) => arr.findIndex((x) => x.id === s.id) === i);
}

const QUESTION_KEYWORDS: Record<string, string[]> = {
  temperature: ['temperature', 'hot', 'cold', 'kelvin', 'warm'],
  distance: ['distance', 'far', 'light year', 'light-year', 'lightyears', 'parsecs', 'away'],
  radius: ['radius', 'size', 'big', 'large', 'diameter'],
  mass: ['mass', 'heavy', 'weigh', 'massive'],
  luminosity: ['luminosity', 'luminous', 'bright', 'brightness', 'shine'],
  spectralType: ['spectral', 'spectral type', 'spectral class', 'what type', 'what kind of star'],
  constellation: ['constellation', 'where is', 'which constellation', 'located'],
  facts: ['fact', 'facts', 'interesting', 'tell me about', 'about', 'overview', 'story', 'who is', 'what is'],
  age: ['age', 'old', 'how old', 'years old'],
  magnitude: ['magnitude', 'apparent', 'absolute magnitude', 'how bright does it look'],
  color: ['color', 'colour', 'hue', 'what color'],
  hottest: ['hottest', 'hottest star', 'which star is hottest', 'most hot'],
  coldest: ['coldest', 'coolest', 'coldest star', 'which star is coldest'],
  closest: ['closest', 'nearest', 'closest star', 'which star is closest', 'which star is nearest'],
  brightest: ['brightest', 'which star is brightest', 'most luminous', 'most bright'],
  largest: ['largest', 'biggest', 'largest star', 'which star is largest', 'biggest star'],
  compare: ['compare', 'comparison', 'versus', ' vs ', ' vs.', 'difference between', 'which is bigger', 'which is hotter', 'which is closer'],
};

function detectIntent(lower: string): string {
  for (const [intent, keywords] of Object.entries(QUESTION_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) return intent;
  }
  return 'facts';
}

function generateGuideResponse(input: string): string {
  const lower = input.toLowerCase().trim();
  const stars = findStarsInQuery(lower);
  const intent = detectIntent(lower);

  // Comparison queries
  if (intent === 'compare' && stars.length >= 2) {
    const [a, b] = stars;
    const lines = [
      `Comparing ${a.name} and ${b.name}:`,
      ``,
      `${a.name}: ${a.distanceLightYears} ly, ${a.temperatureKelvin.toLocaleString()} K, ${a.spectralClass}, radius ${a.radiusSolar} R☉, mass ${a.massSolar} M☉.`,
      `${b.name}: ${b.distanceLightYears} ly, ${b.temperatureKelvin.toLocaleString()} K, ${b.spectralClass}, radius ${b.radiusSolar} R☉, mass ${b.massSolar} M☉.`,
      ``,
    ];
    if (a.temperatureKelvin > b.temperatureKelvin) lines.push(`${a.name} is hotter (${a.temperatureKelvin.toLocaleString()} K vs ${b.temperatureKelvin.toLocaleString()} K).`);
    else lines.push(`${b.name} is hotter (${b.temperatureKelvin.toLocaleString()} K vs ${a.temperatureKelvin.toLocaleString()} K).`);
    if (a.distanceLightYears < b.distanceLightYears) lines.push(`${a.name} is closer to Earth (${a.distanceLightYears} ly vs ${b.distanceLightYears} ly).`);
    else lines.push(`${b.name} is closer to Earth (${b.distanceLightYears} ly vs ${a.distanceLightYears} ly).`);
    if (a.radiusSolar > b.radiusSolar) lines.push(`${a.name} is physically larger (${a.radiusSolar} R☉ vs ${b.radiusSolar} R☉).`);
    else lines.push(`${b.name} is physically larger (${b.radiusSolar} R☉ vs ${a.radiusSolar} R☉).`);
    return lines.join('\n');
  }

  // Superlative queries (hottest, closest, brightest, largest)
  if (stars.length === 0 && (intent === 'hottest' || intent === 'coldest' || intent === 'closest' || intent === 'brightest' || intent === 'largest')) {
    let result: Star;
    let label: string;
    let unit: string;
    if (intent === 'hottest') { result = ALL_STARS.reduce((a, b) => a.temperatureKelvin > b.temperatureKelvin ? a : b); label = 'hottest'; unit = `${result.temperatureKelvin.toLocaleString()} K`; }
    else if (intent === 'coldest') { result = ALL_STARS.reduce((a, b) => a.temperatureKelvin < b.temperatureKelvin ? a : b); label = 'coolest'; unit = `${result.temperatureKelvin.toLocaleString()} K`; }
    else if (intent === 'closest') { result = ALL_STARS.reduce((a, b) => a.distanceLightYears < b.distanceLightYears ? a : b); label = 'closest'; unit = `${result.distanceLightYears} light-years`; }
    else if (intent === 'brightest') { result = ALL_STARS.reduce((a, b) => a.apparentMagnitude < b.apparentMagnitude ? a : b); label = 'brightest in our sky'; unit = `apparent magnitude ${result.apparentMagnitude}`; }
    else { result = ALL_STARS.reduce((a, b) => a.radiusSolar > b.radiusSolar ? a : b); label = 'largest'; unit = `${result.radiusSolar} solar radii`; }
    return `The ${label} star in our catalog is ${result.name}, in the constellation ${result.constellation}, at ${unit}. It is a ${result.spectralClass} star ${result.distanceLightYears} light-years away. ${result.facts[0]}`;
  }

  // Single-star specific questions
  if (stars.length === 1) {
    const star = stars[0];
    switch (intent) {
      case 'temperature':
        return `${star.name} has a surface temperature of ${star.temperatureKelvin.toLocaleString()} K (${star.color.toLowerCase()} in hue). For context, our Sun is about 5,778 K — so ${star.name} is ${star.temperatureKelvin > 5778 ? 'hotter' : 'cooler'} than the Sun.`;
      case 'distance':
        return `${star.name} is ${star.distanceLightYears.toLocaleString()} light-years away (${star.distanceParsecs} parsecs). The light you see tonight left the star in ${formatYear(star.lightDepartureYear)} — it has been traveling for ${star.distanceLightYears.toLocaleString()} years to reach your eye.`;
      case 'radius':
        return `${star.name} has a radius of ${star.radiusSolar} solar radii — meaning it is ${star.radiusSolar} times the size of our Sun. ${star.radiusSolar > 100 ? 'It is a true giant.' : star.radiusSolar < 1 ? 'It is a compact star, smaller than the Sun.' : 'It is comparable to or larger than the Sun.'}`;
      case 'mass':
        return `${star.name} has a mass of ${star.massSolar} solar masses. ${star.massSolar > 10 ? 'It is a massive star that will burn fast and end spectacularly.' : star.massSolar < 0.5 ? 'It is a low-mass star that will live for hundreds of billions of years.' : 'It is in a similar mass range to the Sun.'}`;
      case 'luminosity':
        return `${star.name} shines with ${star.luminositySolar.toLocaleString()} times the luminosity of the Sun. ${star.luminositySolar > 1000 ? 'It is a brilliantly powerful star.' : star.luminositySolar < 0.1 ? 'It is a dim star, far fainter than the Sun.' : 'It is moderately luminous.'}`;
      case 'spectralType':
        return `${star.name} is a ${star.spectralClass} star (spectral type ${star.spectralType}). This means it is ${star.color.toLowerCase()} with a surface temperature of about ${star.temperatureKelvin.toLocaleString()} K.`;
      case 'constellation':
        return `${star.name} is located in the constellation ${star.constellation} (${star.constellationAbbr}). Its formal designation is ${star.designation}.`;
      case 'age':
        return `${star.name} is approximately ${star.ageBillionYears} billion years old. ${star.ageBillionYears > 5 ? 'It is older than the Sun.' : star.ageBillionYears < 1 ? 'It is young by stellar standards.' : 'It is roughly the same age as the Sun.'}`;
      case 'magnitude':
        return `${star.name} has an apparent magnitude of ${star.apparentMagnitude} (how bright it looks from Earth) and an absolute magnitude of ${star.absoluteMagnitude} (its true brightness at 10 parsecs).`;
      case 'color':
        return `${star.name} appears ${star.color.toLowerCase()} to the eye, with a hex color of ${star.colorHex}. This color comes from its surface temperature of ${star.temperatureKelvin.toLocaleString()} K.`;
      case 'facts':
      default:
        return `${star.name} sits in the constellation ${star.constellation}, about ${star.distanceLightYears.toLocaleString()} light-years away. ${star.story} It is a ${star.spectralClass} star with a surface temperature of ${star.temperatureKelvin.toLocaleString()} K — ${star.color.toLowerCase()} in hue. ${star.facts[0]}`;
    }
  }

  // General questions
  if (lower.includes('light') || lower.includes('time') || lower.includes('travel')) {
    return 'Light travels at 299,792 kilometers per second — fast, but finite. So when you look at a star 100 light-years away, you see it as it was 100 years ago. The night sky is not a snapshot; it is a mosaic of different eras, all arriving at your eye at once.';
  }
  if (lower.includes('galaxy') || lower.includes('milky')) {
    return 'Our Milky Way holds over 100 billion stars. The Sun is one of them, orbiting the galactic center every 230 million years. The light from every star you can see tonight has crossed a fraction of that vast spiral to reach you.';
  }
  if (lower.includes('hello') || lower.includes('hi') || lower.includes('start')) {
    return 'Welcome, traveler. Pick any star from the galaxy and I will tell you what Earth was doing when its light began the journey to you. You can ask about a star\'s temperature, distance, size, mass, or ask me to compare two stars.';
  }
  if (stars.length === 0) {
    return `I can tell you about any of the ${ALL_STARS.length} stars in our catalog. Ask me "What is Sirius\' temperature?" or "How far is Rigel?" or "Compare Sirius and Vega" or "Which star is hottest?" — I understand specific questions, not just names.`;
  }
  return `I found ${stars.map((s) => s.name).join(' and ')} in your question. Could you ask more specifically — for example, "What is ${stars[0].name}\'s temperature?" or "How far is ${stars[0].name}?"`;
}

interface Message {
  role: 'guide' | 'user';
  content: string;
}

function CosmicGuide() {
  const [messages, setMessages] = useState<Message[]>([{ role: 'guide', content: GUIDE_INTRO }]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typing, streamingText]);

  function send(text: string) {
    const query = text.trim();
    if (!query) return;
    const userMsg: Message = { role: 'user', content: query };
    setMessages((m) => [...m, userMsg]);
    setInput('');
    setTyping(true);
    setStreamingText('');
    setTimeout(() => {
      const reply = generateGuideResponse(query);
      setTyping(false);
      // Stream the response character by character
      let i = 0;
      const stream = () => {
        if (i <= reply.length) {
          setStreamingText(reply.slice(0, i));
          i += 2;
          setTimeout(stream, 15);
        } else {
          setMessages((m) => [...m, { role: 'guide', content: reply }]);
          setStreamingText('');
        }
      };
      stream();
    }, 600 + Math.random() * 400);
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

  const suggestions = [
    'What is a light-year?',
    'Which star is closest to Earth?',
    'Why do stars twinkle?',
    'How old is the universe?',
  ];

  return (
    <GlassCard className="overflow-hidden" glow="purple">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
        <div className="flex items-center gap-3">
          {/* AI Avatar */}
          <motion.div
            animate={{ scale: [1, 1.15, 1], rotate: [0, 5, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-space-cosmic via-space-nebula to-space-purple"
          >
            <Sparkles className="h-4 w-4 text-white" />
            <div className="absolute inset-0 rounded-full bg-space-nebula/30 blur-md" />
          </motion.div>
          <div>
            <p className="text-sm font-semibold text-white">Cosmic Guide</p>
            <p className="text-[10px] text-white/40">AI narrator · Online</p>
          </div>
        </div>
        <button
          onClick={speakLast}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
            speaking ? 'bg-rose-500/20 text-rose-300' : 'border border-white/10 bg-white/5 text-white/70 hover:text-white'
          }`}
        >
          {speaking ? (
            <motion.span animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 0.5, repeat: Infinity }}>
              <Square className="h-3 w-3" />
            </motion.span>
          ) : (
            <Volume2 className="h-3 w-3" />
          )}
          {speaking ? 'Stop' : 'Narrate'}
        </button>
      </div>

      <div ref={scrollRef} className="h-80 space-y-3 overflow-y-auto p-5">
        {messages.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {m.role === 'guide' && (
              <div className="mr-2 mt-1 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-space-cosmic to-space-nebula">
                <Sparkles className="h-3 w-3 text-white" />
              </div>
            )}
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-gradient-to-br from-space-cosmic to-space-nebula text-white shadow-[0_0_20px_-5px_rgba(99,102,241,0.4)]'
                  : 'border border-white/10 bg-white/5 text-white/80'
              }`}
            >
              {m.content}
            </div>
          </motion.div>
        ))}
        {/* Streaming message */}
        {streamingText && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start"
          >
            <div className="mr-2 mt-1 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-space-cosmic to-space-nebula">
              <Sparkles className="h-3 w-3 text-white" />
            </div>
            <div className="max-w-[80%] rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm leading-relaxed text-white/80">
              {streamingText}
              <motion.span
                animate={{ opacity: [0, 1, 0] }}
                transition={{ duration: 0.8, repeat: Infinity }}
                className="ml-0.5 inline-block h-3 w-1.5 bg-space-gold align-middle"
              />
            </div>
          </motion.div>
        )}
        {typing && (
          <div className="flex justify-start">
            <div className="mr-2 mt-1 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-space-cosmic to-space-nebula">
              <Sparkles className="h-3 w-3 text-white" />
            </div>
            <div className="flex gap-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  animate={{ opacity: [0.3, 1, 0.3], y: [0, -4, 0] }}
                  transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
                  className="h-1.5 w-1.5 rounded-full bg-space-gold"
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Suggested questions */}
      {messages.length <= 1 && (
        <div className="flex flex-wrap gap-2 px-5 pb-2">
          {suggestions.map((s) => (
            <motion.button
              key={s}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => send(s)}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/60 transition-colors hover:border-space-gold/30 hover:text-white"
            >
              {s}
            </motion.button>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 border-t border-white/10 p-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') send(input); }}
          placeholder="Ask about a star, light, or the galaxy..."
          className="flex-1 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-space-gold/40 focus:outline-none"
        />
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => send(input)}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-space-cosmic to-space-nebula text-white shadow-[0_0_20px_-5px_rgba(99,102,241,0.5)]"
        >
          <Send className="h-4 w-4" />
        </motion.button>
      </div>
    </GlassCard>
  );
}

function NasaGallery() {
  const [active, setActive] = useState(0);
  const [loaded, setLoaded] = useState<Set<number>>(new Set());
  const [errors, setErrors] = useState<Set<number>>(new Set());
  const [fullscreen, setFullscreen] = useState(false);

  const handleLoad = (i: number) => setLoaded((prev) => new Set(prev).add(i));
  const handleError = (i: number) => setErrors((prev) => new Set(prev).add(i));

  const fallbackBg = 'linear-gradient(135deg, #0a0e23 0%, #1a1a3e 50%, #2d1b4e 100%)';

  const goNext = useCallback(() => setActive((a) => (a + 1) % GALLERY.length), []);
  const goPrev = useCallback(() => setActive((a) => (a - 1 + GALLERY.length) % GALLERY.length), []);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false);
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreen, goNext, goPrev]);

  // Keyboard nav for main gallery
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (fullscreen) return;
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreen, goNext, goPrev]);

  // Preload next image
  useEffect(() => {
    const next = (active + 1) % GALLERY.length;
    const img = new Image();
    img.src = GALLERY[next].url;
  }, [active]);

  return (
    <>
      <div>
        <div className="group relative overflow-hidden rounded-3xl border border-white/10">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              className="relative aspect-[16/10] w-full"
            >
              {!loaded.has(active) && !errors.has(active) && (
                <div className="absolute inset-0 flex items-center justify-center" style={{ background: fallbackBg }}>
                  <div className="flex flex-col items-center gap-3">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-space-gold" />
                    <p className="text-xs text-white/40">Loading image...</p>
                  </div>
                </div>
              )}
              {errors.has(active) ? (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3" style={{ background: fallbackBg }}>
                  <ImageIcon className="h-10 w-10 text-white/20" />
                  <p className="text-sm text-white/40">Image unavailable</p>
                  <p className="text-xs text-white/30">{GALLERY[active].title}</p>
                </div>
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={GALLERY[active].url}
                  alt={GALLERY[active].title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                  onLoad={() => handleLoad(active)}
                  onError={() => handleError(active)}
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-space-black via-space-black/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <p className="text-xs uppercase tracking-wider text-space-gold">{GALLERY[active].source}</p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-white">{GALLERY[active].title}</h3>
                <p className="mt-1 max-w-xl text-sm text-white/70">{GALLERY[active].caption}</p>
                <p className="mt-2 text-[10px] uppercase tracking-wider text-white/30">Credit: {GALLERY[active].credit}</p>
              </div>

              {/* Nav arrows */}
              <button
                onClick={goPrev}
                className="absolute left-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white opacity-0 backdrop-blur-sm transition-all hover:bg-black/60 group-hover:opacity-100"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={goNext}
                className="absolute right-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white opacity-0 backdrop-blur-sm transition-all hover:bg-black/60 group-hover:opacity-100"
                aria-label="Next image"
              >
                <ChevronRight className="h-5 w-5" />
              </button>

              {/* Fullscreen button */}
              <button
                onClick={() => setFullscreen(true)}
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white opacity-0 backdrop-blur-sm transition-all hover:bg-black/60 group-hover:opacity-100"
                aria-label="Open fullscreen"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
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
              {!loaded.has(i) && !errors.has(i) && (
                <div className="absolute inset-0 animate-pulse" style={{ background: fallbackBg }} />
              )}
              {errors.has(i) ? (
                <div className="flex h-full w-full items-center justify-center" style={{ background: fallbackBg }}>
                  <ImageIcon className="h-4 w-4 text-white/20" />
                </div>
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={g.url}
                  alt={g.title}
                  className="h-full w-full object-cover transition-transform duration-300 hover:scale-110"
                  loading="lazy"
                  onLoad={() => handleLoad(i)}
                  onError={() => handleError(i)}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Fullscreen lightbox */}
      <AnimatePresence>
        {fullscreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-space-black/95 backdrop-blur-xl"
            onClick={() => setFullscreen(false)}
          >
            <button
              onClick={() => setFullscreen(false)}
              className="absolute right-6 top-6 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              aria-label="Close fullscreen"
            >
              <X className="h-5 w-5" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); goPrev(); }}
              className="absolute left-6 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); goNext(); }}
              className="absolute right-6 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              aria-label="Next image"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
            <motion.div
              key={active}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4 }}
              className="relative max-h-[85vh] max-w-[90vw]"
              onClick={(e) => e.stopPropagation()}
            >
              {errors.has(active) ? (
                <div className="flex h-[60vh] w-[80vw] flex-col items-center justify-center gap-3" style={{ background: fallbackBg }}>
                  <ImageIcon className="h-12 w-12 text-white/20" />
                  <p className="text-white/40">Image unavailable</p>
                </div>
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={GALLERY[active].url}
                  alt={GALLERY[active].title}
                  className="max-h-[85vh] max-w-[90vw] rounded-2xl object-contain"
                />
              )}
              <div className="mt-4 text-center">
                <p className="text-xs uppercase tracking-wider text-space-gold">{GALLERY[active].source}</p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-white">{GALLERY[active].title}</h3>
                <p className="mt-1 max-w-xl mx-auto text-sm text-white/70">{GALLERY[active].caption}</p>
                <p className="mt-3 text-[10px] uppercase tracking-wider text-white/30">
                  {active + 1} / {GALLERY.length} · Use arrow keys to navigate · Esc to close
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

interface LocationInfo {
  lat: number;
  lon: number;
  city: string;
  region: string;
  country: string;
  countryName: string;
}

function SkyVisibility() {
  const [location, setLocation] = useState<LocationInfo | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'located' | 'denied'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [moonPhase, setMoonPhase] = useState(0);

  useEffect(() => {
    const lp = 2551443;
    const now = Date.now() / 1000;
    const newMoon = 592500;
    const phase = ((now - newMoon) % lp) / lp;
    setMoonPhase(phase);
  }, []);

  async function reverseGeocode(lat: number, lon: number): Promise<LocationInfo> {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10&addressdetails=1`,
        { headers: { 'Accept-Language': 'en' } }
      );
      if (!res.ok) throw new Error('geocode failed');
      const data = await res.json();
      const a = data.address || {};
      const city = a.city || a.town || a.village || a.county || a.municipality || 'Unknown';
      const region = a.state || a.region || a.province || a.county || '';
      const countryName = a.country || '';
      const country = (data.address?.country_code || countryName).toUpperCase();
      return { lat, lon, city, region, country, countryName };
    } catch {
      return { lat, lon, city: 'Unknown', region: '', country: '', countryName: '' };
    }
  }

  function locate() {
    setStatus('loading');
    setErrorMsg('');
    if (!navigator.geolocation) {
      setStatus('denied');
      setErrorMsg('Geolocation is not supported by this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const info = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
        setLocation(info);
        setStatus('located');
      },
      (err) => {
        setStatus('denied');
        if (err.code === err.PERMISSION_DENIED) {
          setErrorMsg('Location permission denied. Please enable location access in your browser settings to see stars visible from your area.');
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setErrorMsg('Your location could not be determined. Try again or move to an area with better signal.');
        } else if (err.code === err.TIMEOUT) {
          setErrorMsg('Location request timed out. Please try again.');
        } else {
          setErrorMsg('Unable to detect your location. Please try again.');
        }
      },
      { timeout: 10000, enableHighAccuracy: false }
    );
  }

  const moonFraction = Math.round(moonPhase * 100);
  const moonLabel = moonPhase < 0.03 || moonPhase > 0.97 ? 'New Moon' : moonPhase < 0.5 ? 'Waxing' : moonPhase < 0.53 ? 'Full Moon' : 'Waning';

  // Determine hemisphere and filter visible stars
  const isSouthern = location ? location.lat < 0 : false;
  const visibleStars = useMemo(() => {
    if (!location) return ALL_STARS.slice(0, 5);
    const southernConstellations = ['Crux', 'Carina', 'Centaurus', 'Scorpius'];
    const northernConstellations = ['Ursa Minor', 'Cygnus', 'Lyra', 'Cepheus', 'Cassiopeia', 'Draco'];
    return ALL_STARS
      .filter((s) => {
        if (Math.abs(location.lat) < 23.5) return true;
        if (isSouthern) {
          return southernConstellations.includes(s.constellation) || !northernConstellations.includes(s.constellation);
        }
        return northernConstellations.includes(s.constellation) || !southernConstellations.includes(s.constellation);
      })
      .slice(0, 5);
  }, [location, isSouthern]);

  // Approximate rise/set times based on RA-like position (simplified)
  function approxRiseSet(star: Star) {
    const hour = Math.abs(star.position[0] + star.position[2]) % 24;
    const riseHour = Math.round((20 + hour * 0.5) % 24);
    const setHour = Math.round((riseHour + 9) % 24);
    return {
      rise: `${String(riseHour).padStart(2, '0')}:${String(Math.round(star.position[1] * 30)).padStart(2, '0')}`,
      set: `${String(setHour).padStart(2, '0')}:${String(Math.round(star.position[2] * 30)).padStart(2, '0')}`,
    };
  }

  const locationLabel = location
    ? [location.city, location.region, location.countryName].filter(Boolean).join(', ')
    : '';

  return (
    <GlassCard className="p-6" glow="blue">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Navigation className="h-5 w-5 text-space-cosmic" />
          <h3 className="font-display text-xl font-semibold text-white">Sky Visibility Tonight</h3>
        </div>
        <button
          onClick={locate}
          disabled={status === 'loading'}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white transition-all hover:bg-white/10 disabled:opacity-60"
        >
          {status === 'loading' ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Locating...
            </>
          ) : status === 'located' ? (
            <>
              <MapPin className="h-3.5 w-3.5 text-emerald-400" /> Update location
            </>
          ) : (
            <>
              <MapPin className="h-3.5 w-3.5" /> Use my location
            </>
          )}
        </button>
      </div>

      {/* Success message */}
      {status === 'located' && location && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-400" />
          <div className="flex-1">
            <p className="text-sm font-medium text-emerald-300">
              Location detected: {locationLabel || 'Unknown area'}
            </p>
            <p className="mt-1 font-mono text-xs text-white/50">
              {location.lat >= 0 ? '+' : ''}{location.lat.toFixed(4)}°{location.lat >= 0 ? 'N' : 'S'} ·{' '}
              {location.lon >= 0 ? '+' : ''}{location.lon.toFixed(4)}°{location.lon >= 0 ? 'E' : 'W'} ·{' '}
              {isSouthern ? 'Southern Hemisphere' : 'Northern Hemisphere'}
            </p>
          </div>
        </motion.div>
      )}

      {/* Error message */}
      {status === 'denied' && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-3"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-400" />
          <div className="flex-1">
            <p className="text-sm font-medium text-amber-300">Location unavailable</p>
            <p className="mt-1 text-xs text-white/50">{errorMsg || 'Could not detect your location. Showing general sky information.'}</p>
          </div>
        </motion.div>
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
            <StarIcon className="h-6 w-6 text-emerald-400" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-white/40">Viewing quality</p>
            <p className="font-display text-lg font-semibold text-white">Good</p>
            <p className="text-xs text-white/50">
              {location ? `Stars visible from ${isSouthern ? 'southern' : 'northern'} sky` : 'Clear skies expected'}
            </p>
          </div>
        </div>
      </div>

      {/* Visible stars */}
      <div className="mt-6">
        <p className="mb-3 text-xs uppercase tracking-wider text-white/40">
          {location ? `Visible tonight from ${location.city || 'your location'}` : 'Featured stars to observe tonight'}
        </p>
        <div className="space-y-2">
          {visibleStars.map((s) => {
            const rs = approxRiseSet(s);
            return (
              <div key={s.id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.colorHex, boxShadow: `0 0 10px ${s.colorHex}` }} />
                <div className="flex-1">
                  <p className="text-sm font-medium text-white">{s.name}</p>
                  <p className="text-xs text-white/40">{s.constellation}</p>
                </div>
                <div className="text-right text-xs">
                  <p className="text-white/60">Rise {rs.rise} · Set {rs.set}</p>
                  <p className="text-white/40">Light from {formatYear(s.lightDepartureYear)}</p>
                </div>
              </div>
            );
          })}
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
            { value: String(ALL_STARS.length), label: 'Featured stars', icon: StarIcon },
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
