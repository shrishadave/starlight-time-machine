'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { ALL_STARS, getStarById, type Star } from '@/lib/stars';

interface FavoritesContextValue {
  favorites: string[];
  recentlyViewed: string[];
  toggleFavorite: (starId: string) => Promise<void>;
  isFavorite: (starId: string) => boolean;
  recordView: (starId: string) => Promise<void>;
  loading: boolean;
}

const FavoritesContext = createContext<FavoritesContextValue | undefined>(undefined);

const LS_FAV_KEY = 'starlight:favorites';
const LS_RECENT_KEY = 'starlight:recently_viewed';

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const loadFavorites = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      const lsFav = typeof window !== 'undefined' ? localStorage.getItem(LS_FAV_KEY) : null;
      const lsRecent = typeof window !== 'undefined' ? localStorage.getItem(LS_RECENT_KEY) : null;
      setFavorites(lsFav ? JSON.parse(lsFav) : []);
      setRecentlyViewed(lsRecent ? JSON.parse(lsRecent) : []);
      setLoading(false);
      return;
    }
    try {
      const [favRes, recentRes] = await Promise.all([
        supabase.from('star_favorites').select('star_id').order('created_at', { ascending: false }),
        supabase.from('star_recently_viewed').select('star_id').order('viewed_at', { ascending: false }).limit(12),
      ]);
      setFavorites((favRes.data || []).map((r: { star_id: string }) => r.star_id));
      setRecentlyViewed((recentRes.data || []).map((r: { star_id: string }) => r.star_id));
    } catch {
      const lsFav = typeof window !== 'undefined' ? localStorage.getItem(LS_FAV_KEY) : null;
      const lsRecent = typeof window !== 'undefined' ? localStorage.getItem(LS_RECENT_KEY) : null;
      setFavorites(lsFav ? JSON.parse(lsFav) : []);
      setRecentlyViewed(lsRecent ? JSON.parse(lsRecent) : []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  const toggleFavorite = useCallback(async (starId: string) => {
    const star = getStarById(starId);
    if (!star) return;
    const isFav = favorites.includes(starId);
    // Optimistic update
    setFavorites((prev) => (isFav ? prev.filter((id) => id !== starId) : [starId, ...prev]));

    if (!isSupabaseConfigured()) {
      setFavorites((prev) => {
        const updated = isFav ? prev.filter((id) => id !== starId) : [starId, ...prev];
        if (typeof window !== 'undefined') localStorage.setItem(LS_FAV_KEY, JSON.stringify(updated));
        return updated;
      });
      return;
    }
    try {
      if (isFav) {
        await supabase.from('star_favorites').delete().eq('star_id', starId);
      } else {
        await supabase.from('star_favorites').upsert(
          { star_id: starId, star_name: star.name },
          { onConflict: 'star_id' }
        );
      }
    } catch {
      setFavorites((prev) => (isFav ? [starId, ...prev] : prev.filter((id) => id !== starId)));
    }
  }, [favorites]);

  const isFavorite = useCallback((starId: string) => favorites.includes(starId), [favorites]);

  const recordView = useCallback(async (starId: string) => {
    const star = getStarById(starId);
    if (!star) return;
    setRecentlyViewed((prev) => [starId, ...prev.filter((id) => id !== starId)].slice(0, 12));

    if (!isSupabaseConfigured()) {
      setRecentlyViewed((prev) => {
        const updated = [starId, ...prev.filter((id) => id !== starId)].slice(0, 12);
        if (typeof window !== 'undefined') localStorage.setItem(LS_RECENT_KEY, JSON.stringify(updated));
        return updated;
      });
      return;
    }
    try {
      await supabase.from('star_recently_viewed').upsert(
        { star_id: starId, star_name: star.name, viewed_at: new Date().toISOString() },
        { onConflict: 'star_id' }
      );
    } catch {
      // silent
    }
  }, []);

  return (
    <FavoritesContext.Provider
      value={{ favorites, recentlyViewed, toggleFavorite, isFavorite, recordView, loading }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites must be used within FavoritesProvider');
  return ctx;
}

export function useFavoriteStars() {
  const { favorites } = useFavorites();
  return favorites.map((id) => getStarById(id)).filter(Boolean) as Star[];
}

export function useRecentlyViewedStars() {
  const { recentlyViewed } = useFavorites();
  return recentlyViewed.map((id) => getStarById(id)).filter(Boolean) as Star[];
}
