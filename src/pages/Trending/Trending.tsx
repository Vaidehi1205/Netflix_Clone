import { useEffect, useState } from 'react';
import { Helmet } from '@/components/Helmet/Helmet';
import HeroBanner from '@/components/HeroBanner/HeroBanner';
import MovieRow from '@/components/MovieRow/MovieRow';
import Footer from '@/components/Footer/Footer';
import {
  getTrending,
  getTopRatedMovies,
  getPopularInIndia,
  getUpcomingMovies,
} from '@/services/tmdb';
import type { MediaItem } from '@/types';

export default function Trending() {
  const [hero, setHero] = useState<MediaItem | null>(null);
  const [rows, setRows] = useState<{ title: string; items: MediaItem[] }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [today, week, india, topRated, upcoming] = await Promise.all([
          getTrending('day'),
          getTrending('week'),
          getPopularInIndia(),
          getTopRatedMovies(),
          getUpcomingMovies(),
        ]);
        setHero(today[0] ?? null);
        setRows([
          { title: 'Trending Today', items: today.slice(0, 12) },
          { title: 'Trending This Week', items: week.slice(0, 12) },
          { title: 'Most Popular in India', items: india.slice(0, 12) },
          { title: 'Top Rated', items: topRated.slice(0, 12) },
          { title: 'Coming Soon', items: upcoming.slice(0, 12) },
        ]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <>
      <Helmet title="Trending | Netflix Clone" description="Trending movies and TV shows" />
      <HeroBanner item={hero} loading={loading} />
      {rows.map((row) => (
        <MovieRow key={row.title} title={row.title} items={row.items} loading={loading} />
      ))}
      <Footer />
    </>
  );
}
