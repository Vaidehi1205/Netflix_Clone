import { useCallback, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Helmet } from '@/components/Helmet/Helmet';
import HeroBanner from '@/components/HeroBanner/HeroBanner';
import MovieCard from '@/components/MovieCard/MovieCard';
import GenreFilter from '@/components/GenreFilter/GenreFilter';
import PaginationLoader from '@/components/PaginationLoader/PaginationLoader';
import Footer from '@/components/Footer/Footer';
import { useInfiniteScroll, usePaginatedFetch } from '@/hooks/useInfiniteScroll';
import { discoverByGenres, getPopularTV } from '@/services/tmdb';
import type { MediaItem } from '@/types';
import styles from '../Movies/BrowsePage.module.css';

export default function TVShows() {
  const [searchParams] = useSearchParams();
  const genreIds = useMemo(
    () => searchParams.get('genres')?.split(',').filter(Boolean).map(Number) ?? [],
    [searchParams],
  );

  const fetchFn = useCallback(
    (page: number) =>
      genreIds.length ? discoverByGenres(genreIds, 'tv', page) : getPopularTV(page),
    [genreIds],
  );

  const { items, loading, error, hasMore, loadMore, loadPage } =
    usePaginatedFetch<MediaItem>(fetchFn);

  const sentinelRef = useInfiniteScroll({ hasMore, loading, onLoadMore: loadMore });

  useEffect(() => {
    loadPage(1, false);
  }, [genreIds.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps

  const hero = items[0] ?? null;

  return (
    <>
      <Helmet title="TV Shows | Netflix Clone" description="Stream TV shows on Netflix Clone" />
      <GenreFilter />
      <HeroBanner item={hero} loading={loading && !items.length} />

      <div className={styles.gridSection}>
        <div className={styles.grid} role="list">
          {items.map((item) => (
            <MovieCard key={`${item.mediaType}-${item.id}`} item={item} />
          ))}
        </div>

        <div ref={sentinelRef}>
          <PaginationLoader loading={loading} error={error} />
        </div>
      </div>

      <Footer />
    </>
  );
}
