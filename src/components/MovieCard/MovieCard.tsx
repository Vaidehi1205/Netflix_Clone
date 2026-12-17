import { memo, useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import type { MediaItem } from '@/types';
import { getPosterUrl, getMediaBadges } from '@/utils';
import { useUserContext } from '@/contexts/UserContext';
import VideoPreview from '@/components/VideoPreview/VideoPreview';
import { CardSkeleton } from '@/components/LoadingSkeleton/LoadingSkeleton';
import styles from './MovieCard.module.css';

interface MovieCardProps {
  item: MediaItem;
  showProgress?: number;
}

function MovieCardComponent({ item, showProgress }: MovieCardProps) {
  const { isInWatchlist, addToWatchlist, removeFromWatchlist } = useUserContext();
  const [hovered, setHovered] = useState(false);
  const [toast, setToast] = useState('');
  const inList = isInWatchlist(item);
  const badges = getMediaBadges(item);

  const handleAdd = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();
      if (inList) {
        await removeFromWatchlist(item);
        setToast(`"${item.title}" removed from My List`);
      } else {
        await addToWatchlist(item);
        setToast(`"${item.title}" added to My List ✓`);
      }
      setTimeout(() => setToast(''), 3000);
    },
    [inList, item, addToWatchlist, removeFromWatchlist],
  );

  return (
    <>
      <motion.div
        className="content-card"
        role="listitem"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        tabIndex={0}
        aria-label={item.title}
        whileHover={{ scale: 1.08 }}
        transition={{ duration: 0.3 }}
      >
        <div className="card-inner">
          <img
            src={getPosterUrl(item.posterPath, 'w500')}
            alt={item.title}
            loading="lazy"
            decoding="async"
          />
          <div className="netflix-badge" aria-hidden="true">
            N
          </div>

          {hovered && <VideoPreview item={item} active={hovered} />}

          <div className="card-overlay">
            <div className="overlay-top">
              <div className="netflix-badge" aria-hidden="true">
                N
              </div>
            </div>
            <div className="overlay-bottom">
              <div className="overlay-title">{item.title}</div>
              <div className="overlay-controls">
                <button type="button" className="control-btn play-btn" aria-label={`Play ${item.title}`} />
                <button type="button" className="control-btn check-btn" aria-label="Mark as watched" />
                <button type="button" className="control-btn thumbs-btn" aria-label="Rate thumbs up" />
                <button type="button" className="control-btn more-btn" aria-label="More options" />
                <button
                  type="button"
                  className={`control-btn add-btn ${inList ? 'added' : ''}`}
                  title={inList ? 'Remove from My List' : 'Add to My List'}
                  aria-label={inList ? `Remove ${item.title} from My List` : `Add ${item.title} to My List`}
                  aria-pressed={inList}
                  onClick={handleAdd}
                />
              </div>
              <div className="overlay-info">
                {badges.map((badge) => (
                  <div key={badge} className="info-badge">
                    {badge}
                  </div>
                ))}
              </div>
              {showProgress !== undefined && showProgress > 0 && (
                <div className={styles.progressBar} role="progressbar" aria-valuenow={showProgress} aria-valuemin={0} aria-valuemax={100}>
                  <div className={styles.progressFill} style={{ width: `${showProgress}%` }} />
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
      {toast && <div className={`toast show ${styles.toast}`}>{toast}</div>}
    </>
  );
}

export { CardSkeleton };
export default memo(MovieCardComponent);
