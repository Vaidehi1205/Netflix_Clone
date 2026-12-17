import { useEffect, useState } from 'react';
import { Helmet } from '@/components/Helmet/Helmet';
import HeroBanner from '@/components/HeroBanner/HeroBanner';
import MovieRow from '@/components/MovieRow/MovieRow';
import Footer from '@/components/Footer/Footer';
import {
  getTrending,
  getUpcomingMovies,
  getNowPlaying,
  getTopRatedMovies,
} from '@/services/tmdb';
import type { MediaItem } from '@/types';

export default function NewPopular() {
  const [hero, setHero] = useState<MediaItem | null>(null);
  const [rows, setRows] = useState<{ title: string; items: MediaItem[] }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [trending, upcoming, nowPlaying, topRated] = await Promise.all([
          getTrending('week'),
          getUpcomingMovies(),
          getNowPlaying(),
          getTopRatedMovies(),
        ]);
        setHero(upcoming[0] ?? trending[0] ?? null);
        setRows([
          { title: 'Trending Now', items: trending.slice(0, 12) },
          { title: 'Coming Soon', items: upcoming.slice(0, 12) },
          { title: 'New Releases', items: nowPlaying.slice(0, 12) },
          { title: 'Top Rated', items: topRated.slice(0, 12) },
        ]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <>
      <Helmet title="New & Popular | Netflix Clone" description="New and popular content" />
      <HeroBanner item={hero} loading={loading} />
      {rows.map((row) => (
        <MovieRow key={row.title} title={row.title} items={row.items} loading={loading} />
      ))}
      <Footer />
    </>
  );
}
