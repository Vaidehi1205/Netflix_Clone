import { useEffect, useState } from 'react';
import { Helmet } from '@/components/Helmet/Helmet';
import HeroBanner from '@/components/HeroBanner/HeroBanner';
import MovieRow from '@/components/MovieRow/MovieRow';
import MovieCard from '@/components/MovieCard/MovieCard';
import Footer from '@/components/Footer/Footer';
import { useRecommendations } from '@/hooks/useRecommendations';
import { useUserContext } from '@/contexts/UserContext';
import {
  getTrending,
  getPopularMovies,
  getPopularTV,
  getPopularInIndia,
  getNowPlaying,
} from '@/services/tmdb';
import type { MediaItem } from '@/types';

export default function Home() {
  const [hero, setHero] = useState<MediaItem | null>(null);
  const [rows, setRows] = useState<{ title: string; items: MediaItem[] }[]>([]);
  const [loading, setLoading] = useState(true);
  const { rows: recRows, loading: recLoading } = useRecommendations();
  const { history } = useUserContext();

  useEffect(() => {
    async function load() {
      try {
        const [trending, movies, tv, india, nowPlaying] = await Promise.all([
          getTrending('day'),
          getPopularMovies(),
          getPopularTV(),
          getPopularInIndia(),
          getNowPlaying(),
        ]);

        setHero(trending[0] ?? null);
        setRows([
          { title: 'Trending Today', items: trending.slice(0, 12) },
          { title: 'Only On Netflix', items: trending.slice(0, 12) },
          { title: 'Popular Movies', items: movies.slice(0, 12) },
          { title: 'TV Shows', items: tv.slice(0, 12) },
          { title: 'Popular in India', items: india.slice(0, 12) },
          { title: 'New on Netflix', items: nowPlaying.slice(0, 12) },
        ]);
      } catch {
        /* handled by empty states */
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const continueItems = history.filter((h) => h.percentage > 0 && h.percentage < 95);

  return (
    <>
      <Helmet title="Home | Netflix Clone" description="Stream movies, TV shows and more" />
      <HeroBanner item={hero} loading={loading} />

      {continueItems.length > 0 && (
        <div className="container" style={{ marginTop: '-80px', position: 'relative', zIndex: 5 }}>
          <section className="content-section" aria-label="Continue Watching">
            <div className="section-header">
              <h2 className="section-title">Continue Watching</h2>
            </div>
            <div className="row-wrapper">
              <div className="content-row" role="list">
                {continueItems.slice(0, 10).map((item) => (
                  <MovieCard
                    key={`${item.mediaType}-${item.id}`}
                    item={item}
                    showProgress={item.percentage}
                  />
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {recRows.map((row) => (
        <MovieRow key={row.title} title={row.title} items={row.items} loading={recLoading} />
      ))}

      {rows.map((row) => (
        <MovieRow key={row.title} title={row.title} items={row.items} loading={loading} />
      ))}

      <Footer />
    </>
  );
}
