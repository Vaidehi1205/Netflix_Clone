import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDebounce } from '@/hooks/useDebounce';
import { searchMulti } from '@/services/tmdb';
import { addSearchHistory, getSearchHistory } from '@/services/firestore';
import { useAuth } from '@/hooks/useAuth';
import type { MediaItem, SearchHistoryItem } from '@/types';
import { getPosterUrl } from '@/utils';
import { SearchResultsSkeleton } from '@/components/LoadingSkeleton/LoadingSkeleton';
import styles from './SearchBar.module.css';

interface SearchBarProps {
  open: boolean;
  onClose: () => void;
}

function SearchBarComponent({ open, onClose }: SearchBarProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<SearchHistoryItem[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const debouncedQuery = useDebounce(query, 400);
  const userId = user?.uid ?? 'anonymous';

  useEffect(() => {
    if (open) {
      setHistory(getSearchHistory(userId));
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery('');
      setResults([]);
      setActiveIndex(-1);
    }
  }, [open, userId]);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      return;
    }

    let cancelled = false;
    setLoading(true);

    searchMulti(debouncedQuery, 1)
      .then((data) => {
        if (!cancelled) setResults(data.slice(0, 8));
      })
      .catch(() => {
        if (!cancelled) setResults([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  const submitSearch = useCallback(
    (q: string) => {
      const trimmed = q.trim();
      if (!trimmed) return;
      addSearchHistory(userId, trimmed);
      onClose();
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    },
    [navigate, onClose, userId],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }

      const items = results.length ? results : history.map((h) => ({ title: h.query }));
      const max = items.length - 1;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, max));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (activeIndex >= 0 && results[activeIndex]) {
          submitSearch(results[activeIndex].title);
        } else {
          submitSearch(query);
        }
      }
    },
    [results, history, activeIndex, query, submitSearch, onClose],
  );

  if (!open) return null;

  return (
    <div
      className={`search-overlay open ${styles.overlay}`}
      role="dialog"
      aria-label="Search"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className={`search-box ${styles.searchBox}`}>
        <input
          ref={inputRef}
          type="search"
          placeholder="Search titles, people, genres..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          aria-autocomplete="list"
          aria-controls="search-suggestions"
          aria-activedescendant={activeIndex >= 0 ? `suggestion-${activeIndex}` : undefined}
        />
        <button type="button" className="search-close" aria-label="Close search" onClick={onClose}>
          ×
        </button>

        <div id="search-suggestions" className={styles.suggestions} role="listbox">
          {loading && <SearchResultsSkeleton count={4} />}

          {!loading && !query && history.length > 0 && (
            <div className={styles.history}>
              <p className={styles.sectionLabel}>Recent searches</p>
              {history.map((h, i) => (
                <button
                  key={h.searchedAt}
                  type="button"
                  role="option"
                  id={`suggestion-${i}`}
                  aria-selected={activeIndex === i}
                  className={activeIndex === i ? styles.active : ''}
                  onClick={() => submitSearch(h.query)}
                >
                  <i className="fas fa-clock" aria-hidden="true" />
                  {h.query}
                </button>
              ))}
            </div>
          )}

          {!loading && query && results.length === 0 && (
            <div className={styles.empty}>
              <i className="fas fa-search" aria-hidden="true" />
              <p>No results found for &quot;{query}&quot;</p>
            </div>
          )}

          {!loading &&
            results.map((item, i) => (
              <button
                key={`${item.mediaType}-${item.id}`}
                type="button"
                role="option"
                id={`suggestion-${i}`}
                aria-selected={activeIndex === i}
                className={`${styles.result} ${activeIndex === i ? styles.active : ''}`}
                onClick={() => submitSearch(item.title)}
              >
                <img src={getPosterUrl(item.posterPath, 'w185')} alt="" loading="lazy" />
                <span>
                  {item.title}
                  <small>{item.mediaType === 'tv' ? 'TV Show' : 'Movie'}</small>
                </span>
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}

export default memo(SearchBarComponent);
