import { memo, useCallback, useRef } from 'react';
import MovieCard from '@/components/MovieCard/MovieCard';
import { MovieRowSkeleton } from '@/components/LoadingSkeleton/LoadingSkeleton';
import type { MediaItem } from '@/types';
import styles from './MovieRow.module.css';

interface MovieRowProps {
  title: string;
  items: MediaItem[];
  loading?: boolean;
  seeAllLink?: string;
}

function MovieRowComponent({ title, items, loading, seeAllLink }: MovieRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLButtonElement>(null);
  const rightRef = useRef<HTMLButtonElement>(null);

  const scroll = useCallback((direction: 'left' | 'right') => {
    const row = rowRef.current;
    if (!row) return;
    const card = row.querySelector('.content-card') as HTMLElement | null;
    const amount = card ? card.offsetWidth * 3 + 24 : 600;
    row.scrollBy({ left: direction === 'left' ? -amount : amount, behavior: 'smooth' });
  }, []);

  const updateArrows = useCallback(() => {
    const row = rowRef.current;
    if (!row) return;
    if (leftRef.current) leftRef.current.style.opacity = row.scrollLeft > 0 ? '' : '0';
    if (rightRef.current) {
      const atEnd = row.scrollLeft + row.clientWidth >= row.scrollWidth - 5;
      rightRef.current.style.opacity = atEnd ? '0' : '';
    }
  }, []);

  if (loading) return <MovieRowSkeleton title={title} />;

  if (!items.length) return null;

  return (
    <div className="container">
      <section className="content-section" aria-label={title}>
        <div className="section-header">
          <h2 className="section-title">
            {title}
            {seeAllLink && (
              <span className="see-all" aria-hidden="true">
                {' '}
                Explore All ›
              </span>
            )}
          </h2>
        </div>
        <div className="row-wrapper">
          <button
            ref={leftRef}
            type="button"
            className="scroll-btn left"
            aria-label={`Scroll ${title} left`}
            onClick={() => scroll('left')}
          >
            <i className="fas fa-chevron-left" aria-hidden="true" />
          </button>
          <div
            ref={rowRef}
            className={`content-row ${styles.row}`}
            onScroll={updateArrows}
            role="list"
          >
            {items.map((item) => (
              <MovieCard key={`${item.mediaType}-${item.id}`} item={item} />
            ))}
          </div>
          <button
            ref={rightRef}
            type="button"
            className="scroll-btn right"
            aria-label={`Scroll ${title} right`}
            onClick={() => scroll('right')}
          >
            <i className="fas fa-chevron-right" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}

export default memo(MovieRowComponent);
