import { memo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { GENRES } from '@/types';
import styles from './GenreFilter.module.css';

interface GenreFilterProps {
  paramKey?: string;
}

function GenreFilterComponent({ paramKey = 'genres' }: GenreFilterProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const selected = searchParams.get(paramKey)?.split(',').filter(Boolean).map(Number) ?? [];

  const toggle = useCallback(
    (genreId: number) => {
      const next = selected.includes(genreId)
        ? selected.filter((id) => id !== genreId)
        : [...selected, genreId];

      const params = new URLSearchParams(searchParams);
      if (next.length) {
        params.set(paramKey, next.join(','));
      } else {
        params.delete(paramKey);
      }
      setSearchParams(params, { replace: true });
    },
    [selected, searchParams, setSearchParams, paramKey],
  );

  return (
    <div className={styles.filter} role="group" aria-label="Filter by genre">
      {GENRES.map((genre) => {
        const isActive = selected.includes(genre.id);
        return (
          <button
            key={genre.id}
            type="button"
            className={`${styles.chip} ${isActive ? styles.active : ''}`}
            aria-pressed={isActive}
            onClick={() => toggle(genre.id)}
          >
            {genre.name}
          </button>
        );
      })}
    </div>
  );
}

export default memo(GenreFilterComponent);
