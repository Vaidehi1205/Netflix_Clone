import { useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Helmet } from '@/components/Helmet/Helmet';
import MovieCard from '@/components/MovieCard/MovieCard';
import PaginationLoader from '@/components/PaginationLoader/PaginationLoader';
import Footer from '@/components/Footer/Footer';
import { useInfiniteScroll, usePaginatedFetch } from '@/hooks/useInfiniteScroll';
import { searchMulti } from '@/services/tmdb';
import { addSearchHistory } from '@/services/firestore';
import { useAuth } from '@/hooks/useAuth';
import type { MediaItem } from '@/types';
import styles from './Search.module.css';

export default function Search() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';
  const { user } = useAuth();
  const userId = user?.uid ?? 'anonymous';

  const fetchFn = useCallback((page: number) => searchMulti(query, page), [query]);

  const { items, loading, error, hasMore, loadMore, reset, loadPage } =
    usePaginatedFetch<MediaItem>(fetchFn);

  const sentinelRef = useInfiniteScroll({ hasMore, loading, onLoadMore: loadMore });

  useEffect(() => {
    if (query) {
      addSearchHistory(userId, query);
      reset();
      loadPage(1, false);
    }
  }, [query]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <Helmet title={`Search: ${query || 'Browse'} | Netflix Clone`} />
      <main className={styles.main}>
        <h1 className={styles.title}>
          {query ? (
            <>
              Results for <span>&quot;{query}&quot;</span>
            </>
          ) : (
            'Search'
          )}
        </h1>

        {!query && (
          <div className={styles.empty}>
            <i className="fas fa-search" aria-hidden="true" />
            <p>Enter a search term to find movies and TV shows.</p>
          </div>
        )}

        {query && !loading && items.length === 0 && (
          <div className={styles.empty}>
            <i className="fas fa-film" aria-hidden="true" />
            <p>No results found for &quot;{query}&quot;</p>
          </div>
        )}

        <div className={styles.grid} role="list">
          {items.map((item) => (
            <MovieCard key={`${item.mediaType}-${item.id}`} item={item} />
          ))}
        </div>

        <div ref={sentinelRef}>
          <PaginationLoader loading={loading} error={error} />
        </div>
      </main>
      <Footer />
    </>
  );
}
