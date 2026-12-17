import { memo } from 'react';
import { motion } from 'framer-motion';
import type { MediaItem } from '@/types';
import { getBackdropUrl } from '@/utils';
import { HeroBannerSkeleton } from '@/components/LoadingSkeleton/LoadingSkeleton';
import styles from './HeroBanner.module.css';

interface HeroBannerProps {
  item: MediaItem | null;
  loading?: boolean;
}

function HeroBannerComponent({ item, loading }: HeroBannerProps) {
  if (loading || !item) return <HeroBannerSkeleton />;

  const backdrop = getBackdropUrl(item.backdropPath, 'original');

  return (
    <header
      className={`hero ${styles.hero}`}
      style={{ backgroundImage: `url(${backdrop})` }}
      aria-label={`Featured: ${item.title}`}
    >
      <motion.div
        className="hero-content"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1 className="hero-title">{item.title}</h1>
        <p className="hero-description">
          {item.overview.slice(0, 200)}
          {item.overview.length > 200 ? '…' : ''}
        </p>
        <div className="hero-button">
          <button type="button" className="btn btn-play" aria-label={`Play ${item.title}`}>
            <i className="fa fa-play" aria-hidden="true" />
            Play
          </button>
          <button type="button" className="btn btn-info" aria-label={`More info about ${item.title}`}>
            <i className="fa fa-info-circle" aria-hidden="true" />
            More Info
          </button>
        </div>
      </motion.div>
    </header>
  );
}

export default memo(HeroBannerComponent);
