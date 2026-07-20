'use client';

import Link from 'next/link';
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Clock, ArrowRight, Star as StarIcon, Sparkles, Trash2, Search, ArrowDownUp } from 'lucide-react';
import { useFavorites, useFavoriteStars, useRecentlyViewedStars } from '@/components/providers/favorites-provider';
import { getFeaturedStar, type Star } from '@/lib/stars';
import { FloatingNav } from '@/components/shared/floating-nav';
import { Footer } from '@/components/shared/footer';
import { StarField } from '@/components/shared/star-field';
import { GlassCard } from '@/components/shared/glass-card';
import { useSound } from '@/hooks/use-sound';
import { toast } from 'sonner';

type SortKey = 'name' | 'distance' | 'temperature' | 'age';

export default function FavoritesPage() {
  const favorites = useFavoriteStars();
  const recentlyViewed = useRecentlyViewedStars();
  const { toggleFavorite, loading } = useFavorites();
  const featured = getFeaturedStar();
  const { play } = useSound();

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('name');
  const [filterType, setFilterType] = useState<string>('all');

  const constellations = useMemo(() => {
    const set = new Set(favorites.map((s) => s.constellation));
    return ['all', ...Array.from(set).sort()];
  }, [favorites]);

  const sortedFiltered = useMemo(() => {
    const q = search.toLowerCase().trim();
    let result = favorites.filter((s) => {
      const matchesSearch = !q || s.name.toLowerCase().includes(q) || s.constellation.toLowerCase().includes(q) || s.spectralClass.toLowerCase().includes(q);
      const matchesType = filterType === 'all' || s.constellation === filterType;
      return matchesSearch && matchesType;
    });
    result = [...result].sort((a, b) => {
      switch (sortBy) {
        case 'distance': return a.distanceLightYears - b.distanceLightYears;
        case 'temperature': return a.temperatureKelvin - b.temperatureKelvin;
        case 'age': return a.ageBillionYears - b.ageBillionYears;
        default: return a.name.localeCompare(b.name);
      }
    });
    return result;
  }, [favorites, search, sortBy, filterType]);

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-space-black">
      <FloatingNav />
      <StarField density={0.3} parallax={false} className="opacity-30" />

      <div className="relative z-10 px-6 pt-28 pb-8">
        <div className="mx-auto max-w-6xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-space-gold/20 bg-space-gold/5 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-space-gold">
              Your Collection
            </span>
            <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              Your <span className="text-gradient-aurora">Favorites</span>
            </h1>
            <p className="mt-3 max-w-2xl text-white/60">
              The stars you've bookmarked and the journeys you've taken — saved across sessions.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="relative z-10 px-6 pb-32">
        <div className="mx-auto max-w-6xl space-y-16">
          {/* Daily featured */}
          <section>
            <div className="mb-6 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-space-gold" />
              <h2 className="font-display text-2xl font-semibold text-white">Today's Featured Star</h2>
            </div>
            <Link href={`/star/${featured.id}`}>
              <GlassCard hover glow="gold" className="group relative overflow-hidden p-8">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_right,rgba(251,191,36,0.1),transparent_60%)]" />
                <div className="relative flex items-center gap-6">
                  <motion.div
                    animate={{ scale: [1, 1.1, 1], opacity: [0.7, 1, 0.7] }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="h-16 w-16 rounded-full"
                    style={{ background: `radial-gradient(circle, #fff, ${featured.colorHex})`, boxShadow: `0 0 40px ${featured.colorHex}` }}
                  />
                  <div className="flex-1">
                    <p className="text-xs uppercase tracking-wider text-space-gold">Featured today</p>
                    <h3 className="mt-1 font-display text-3xl font-semibold text-white">{featured.name}</h3>
                    <p className="text-sm text-white/60">{featured.constellation} · {featured.distanceLightYears} light-years</p>
                  </div>
                  <ArrowRight className="h-6 w-6 text-white/40 transition-transform group-hover:translate-x-1 group-hover:text-white" />
                </div>
              </GlassCard>
            </Link>
          </section>

          {/* Favorites */}
          <section>
            <div className="mb-6 flex items-center gap-2">
              <Heart className="h-5 w-5 text-rose-400" />
              <h2 className="font-display text-2xl font-semibold text-white">Favorite stars</h2>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-white/60">{favorites.length}</span>
            </div>

            {loading ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="glass h-40 animate-pulse rounded-2xl" />
                ))}
              </div>
            ) : favorites.length === 0 ? (
              <GlassCard className="flex flex-col items-center justify-center p-12 text-center">
                <motion.div
                  animate={{ y: [0, -8, 0], scale: [1, 1.05, 1] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <Heart className="h-12 w-12 text-white/20" />
                </motion.div>
                <p className="mt-4 text-lg text-white/60">No favorites yet.</p>
                <p className="text-sm text-white/40">Open any star and tap the heart to save it here.</p>
                <Link href="/galaxy">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-space-cosmic to-space-nebula px-5 py-2.5 text-sm font-semibold text-white"
                  >
                    Explore the galaxy <ArrowRight className="h-4 w-4" />
                  </motion.button>
                </Link>
              </GlassCard>
            ) : (
              <>
                {/* Search + Sort + Filter controls */}
                <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search favorites..."
                      className="w-full rounded-full border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-white/40 focus:border-space-gold/40 focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <ArrowDownUp className="h-4 w-4 text-white/40" />
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortKey)}
                      className="rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-space-gold/40 focus:outline-none"
                    >
                      <option value="name" className="bg-space-deep">Sort: Name</option>
                      <option value="distance" className="bg-space-deep">Sort: Distance</option>
                      <option value="temperature" className="bg-space-deep">Sort: Temperature</option>
                      <option value="age" className="bg-space-deep">Sort: Age</option>
                    </select>
                    <select
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value)}
                      className="rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-space-gold/40 focus:outline-none"
                    >
                      {constellations.map((c) => (
                        <option key={c} value={c} className="bg-space-deep">{c === 'all' ? 'All constellations' : c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {sortedFiltered.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <StarIcon className="h-8 w-8 text-white/20" />
                    <p className="mt-3 text-white/40">No favorites match your search.</p>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <AnimatePresence mode="popLayout">
                      {sortedFiltered.map((star, i) => (
                        <motion.div
                          key={star.id}
                          layout
                          initial={{ opacity: 0, y: 20, scale: 0.9 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
                          transition={{ delay: i * 0.04 }}
                        >
                          <GlassCard hover glow="purple" className="group h-full p-5">
                            <Link href={`/star/${star.id}`} className="block">
                              <div className="flex items-start justify-between">
                                <div className="flex items-center gap-2">
                                  <motion.span
                                    animate={{ scale: [1, 1.2, 1] }}
                                    transition={{ duration: 3, repeat: Infinity, delay: i * 0.2 }}
                                    className="h-3 w-3 rounded-full"
                                    style={{ backgroundColor: star.colorHex, boxShadow: `0 0 12px ${star.colorHex}` }}
                                  />
                                  <span className="text-xs uppercase tracking-wider text-white/40">{star.constellation}</span>
                                </div>
                                <ArrowRight className="h-4 w-4 text-white/30 transition-transform group-hover:translate-x-1 group-hover:text-white" />
                              </div>
                              <h3 className="mt-3 font-display text-2xl font-semibold text-white">{star.name}</h3>
                              <p className="mt-1 text-xs text-white/50">{star.spectralClass} · {star.distanceLightYears} ly</p>
                              <p className="mt-3 text-xs text-space-gold">
                                Light from {star.lightDepartureYear < 0 ? Math.abs(star.lightDepartureYear) + ' BCE' : star.lightDepartureYear}
                              </p>
                            </Link>
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => { toggleFavorite(star.id); toast.success(`Removed ${star.name} from favorites`); play('click'); }}
                              className="mt-4 flex items-center gap-1.5 text-xs text-rose-400/70 transition-colors hover:text-rose-400"
                            >
                              <Trash2 className="h-3 w-3" /> Remove
                            </motion.button>
                          </GlassCard>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </>
            )}
          </section>

          {/* Recently viewed */}
          {recentlyViewed.length > 0 && (
            <section>
              <div className="mb-6 flex items-center gap-2">
                <Clock className="h-5 w-5 text-space-cosmic" />
                <h2 className="font-display text-2xl font-semibold text-white">Recently viewed</h2>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {recentlyViewed.map((star, i) => (
                  <motion.div
                    key={star.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <Link href={`/star/${star.id}`}>
                      <div className="glass group flex items-center gap-3 rounded-xl p-4 transition-all hover:border-white/20">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: star.colorHex, boxShadow: `0 0 10px ${star.colorHex}` }} />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-white">{star.name}</p>
                          <p className="text-xs text-white/40">{star.distanceLightYears} ly</p>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 text-white/30 transition-transform group-hover:translate-x-1 group-hover:text-white" />
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      <Footer />
    </main>
  );
}
