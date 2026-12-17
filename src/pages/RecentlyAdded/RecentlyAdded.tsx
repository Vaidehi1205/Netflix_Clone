import { useEffect, useState } from 'react';
import { Helmet } from '@/components/Helmet/Helmet';
import HeroBanner from '@/components/HeroBanner/HeroBanner';
import MovieRow from '@/components/MovieRow/MovieRow';
import Footer from '@/components/Footer/Footer';
import { getRecentlyAdded, getTrending } from '@/services/tmdb';
import type { MediaItem } from '@/types';

export default function RecentlyAdded() {
  const [hero, setHero] = useState<MediaItem | null>(null);
  const [recent, setRecent] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [added, trending] = await Promise.all([
          getRecentlyAdded(),
          getTrending('week'),
        ]);
        setHero(added[0] ?? trending[0] ?? null);
        setRecent(added);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <>
      <Helmet title="Recently Added | Netflix Clone" description="Titles released in the last 30 days" />
      <HeroBanner item={hero} loading={loading} />
      <MovieRow title="Recently Added (Last 30 Days)" items={recent} loading={loading} />
      <Footer />
    </>
  );
}
