'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Star, TrendingUp, Clock, X, ArrowRight, Sparkles } from 'lucide-react';
import { ALL_STARS, getFeaturedStar, POPULAR_SEARCHES, TRENDING_STARS, type Star as StarType } from '@/lib/stars';
import { useRecentlyViewedStars } from '@/components/providers/favorites-provider';

interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const recentlyViewed = useRecentlyViewedStars();
  const featured = useMemo(() => getFeaturedStar(), []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const stored = localStorage.getItem('starlight:recent_searches');
    if (stored) setRecentSearches(JSON.parse(stored).slice(0, 5));
  }, [open]);

  useEffect(() => {
    if (!open) {
      setQuery('');
    }
  }, [open]);

  const results = useMemo<StarType[]>(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return ALL_STARS.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.constellation.toLowerCase().includes(q) ||
        s.spectralClass.toLowerCase().includes(q) ||
        s.designation.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [query]);

  function go(star: StarType) {
    saveRecent(star.name);
    onOpenChange(false);
    router.push(`/star/${star.id}`);
  }

  function saveRecent(name: string) {
    if (typeof window === 'undefined') return;
    const updated = [name, ...recentSearches.filter((n) => n !== name)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('starlight:recent_searches', JSON.stringify(updated));
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/60 px-4 pt-[10vh] backdrop-blur-sm"
          onClick={() => onOpenChange(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong w-full max-w-2xl overflow-hidden rounded-2xl shadow-2xl"
          >
            {/* Search input */}
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
              <Search className="h-5 w-5 text-space-gold" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search stars, constellations, spectral types..."
                className="flex-1 bg-transparent text-base text-white placeholder:text-white/40 focus:outline-none"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && results[0]) go(results[0]);
                  if (e.key === 'Escape') onOpenChange(false);
                }}
              />
              <button onClick={() => onOpenChange(false)} className="text-white/40 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-2">
              {/* Results */}
              {query.trim() && (
                <div className="mb-2">
                  <p className="px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-white/40">
                    {results.length} matching {results.length === 1 ? 'star' : 'stars'}
                  </p>
                  {results.map((star) => (
                    <button
                      key={star.id}
                      onClick={() => go(star)}
                      className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-white/5"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: star.colorHex, boxShadow: `0 0 12px ${star.colorHex}` }}
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-white">{star.name}</p>
                        <p className="text-xs text-white/50">{star.constellation} · {star.spectralClass}</p>
                      </div>
                      <span className="text-xs text-white/40">{star.distanceLightYears} ly</span>
                      <ArrowRight className="h-3.5 w-3.5 text-white/30 transition-transform group-hover:translate-x-1 group-hover:text-white" />
                    </button>
                  ))}
                  {results.length === 0 && (
                    <p className="px-3 py-6 text-center text-sm text-white/40">No stars match "{query}"</p>
                  )}
                </div>
              )}

              {/* Default content */}
              {!query.trim() && (
                <div className="space-y-4 p-2">
                  {/* Featured */}
                  <div>
                    <p className="flex items-center gap-1.5 px-1 py-1.5 text-[11px] font-medium uppercase tracking-wider text-space-gold">
                      <Sparkles className="h-3 w-3" /> Today's Featured Star
                    </p>
                    <button
                      onClick={() => go(featured)}
                      className="group relative w-full overflow-hidden rounded-xl border border-space-gold/20 bg-gradient-to-br from-amber-500/10 to-orange-500/5 p-4 text-left transition-all hover:border-space-gold/40"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: featured.colorHex, boxShadow: `0 0 20px ${featured.colorHex}` }}
                        />
                        <div className="flex-1">
                          <p className="font-display text-base font-semibold text-white">{featured.name}</p>
                          <p className="text-xs text-white/60">{featured.constellation} · {featured.distanceLightYears} light-years</p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-space-gold transition-transform group-hover:translate-x-1" />
                      </div>
                    </button>
                  </div>

                  {/* Trending */}
                  <div>
                    <p className="flex items-center gap-1.5 px-1 py-1.5 text-[11px] font-medium uppercase tracking-wider text-white/40">
                      <TrendingUp className="h-3 w-3" /> Trending Stars
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {TRENDING_STARS.map((name) => {
                        const star = ALL_STARS.find((s) => s.name === name);
                        if (!star) return null;
                        return (
                          <button
                            key={star.id}
                            onClick={() => go(star)}
                            className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/70 transition-all hover:border-white/20 hover:bg-white/10 hover:text-white"
                          >
                            {star.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Popular */}
                  <div>
                    <p className="flex items-center gap-1.5 px-1 py-1.5 text-[11px] font-medium uppercase tracking-wider text-white/40">
                      <Star className="h-3 w-3" /> Popular Searches
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {POPULAR_SEARCHES.map((name) => {
                        const star = ALL_STARS.find((s) => s.name === name);
                        if (!star) return null;
                        return (
                          <button
                            key={star.id}
                            onClick={() => go(star)}
                            className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/70 transition-all hover:border-white/20 hover:bg-white/10 hover:text-white"
                          >
                            {star.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Recent searches + recently viewed */}
                  {(recentSearches.length > 0 || recentlyViewed.length > 0) && (
                    <div>
                      <p className="flex items-center gap-1.5 px-1 py-1.5 text-[11px] font-medium uppercase tracking-wider text-white/40">
                        <Clock className="h-3 w-3" /> Recent
                      </p>
                      <div className="space-y-0.5">
                        {recentSearches.slice(0, 4).map((name) => {
                          const star = ALL_STARS.find((s) => s.name === name);
                          if (!star) return null;
                          return (
                            <button
                              key={star.id}
                              onClick={() => go(star)}
                              className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs text-white/60 transition-colors hover:bg-white/5 hover:text-white"
                            >
                              <Clock className="h-3 w-3 text-white/30" />
                              {star.name}
                            </button>
                          );
                        })}
                        {recentlyViewed.slice(0, 3).map((star) => (
                          <button
                            key={star.id}
                            onClick={() => go(star)}
                            className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs text-white/60 transition-colors hover:bg-white/5 hover:text-white"
                          >
                            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: star.colorHex }} />
                            {star.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
