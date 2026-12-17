import { useCallback, useEffect, useState } from 'react';
import type { MediaItem } from '@/types';
import { getRecommendations, getSimilar, getPopularInIndia, getTrending } from '@/services/tmdb';
import { useUserContext } from '@/contexts/UserContext';

interface RecommendationRow {
  title: string;
  items: MediaItem[];
}

export function useRecommendations() {
  const { history, watchlist, preferences } = useUserContext();
  const [rows, setRows] = useState<RecommendationRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const result: RecommendationRow[] = [];

    try {
      if (history.length > 0) {
        const recent = history[0];
        const similar = await getSimilar(recent.id, recent.mediaType);
        if (similar.length) {
          result.push({ title: `Because you watched ${recent.title}`, items: similar.slice(0, 12) });
        }
        const recs = await getRecommendations(recent.id, recent.mediaType);
        if (recs.length) {
          result.push({ title: 'Recommended for you', items: recs.slice(0, 12) });
        }
      }

      if (watchlist.length > 0) {
        const base = watchlist[0];
        const similar = await getSimilar(base.id, base.mediaType);
        if (similar.length) {
          result.push({ title: 'Similar to your watchlist', items: similar.slice(0, 12) });
        }
      }

      if (preferences.favoriteGenres.length > 0) {
        const trending = await getTrending('week');
        result.push({ title: 'Trending in your region', items: trending.slice(0, 12) });
      } else {
        const india = await getPopularInIndia();
        result.push({ title: 'Most Popular in India', items: india.slice(0, 12) });
      }

      if (!result.length) {
        const trending = await getTrending('day');
        result.push({ title: 'Trending Today', items: trending.slice(0, 12) });
      }
    } catch {
      /* graceful fallback */
    }

    setRows(result);
    setLoading(false);
  }, [history, watchlist, preferences]);

  useEffect(() => {
    load();
  }, [load]);

  return { rows, loading, refresh: load };
}
