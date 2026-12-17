import { memo, useEffect, useRef, useState } from 'react';
import type { MediaItem } from '@/types';
import { getTrailerKey } from '@/services/tmdb';
import styles from './VideoPreview.module.css';

interface VideoPreviewProps {
  item: MediaItem;
  active: boolean;
}

function VideoPreviewComponent({ item, active }: VideoPreviewProps) {
  const [trailerKey, setTrailerKey] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    if (!active) {
      setPlaying(false);
      return;
    }

    timerRef.current = setTimeout(async () => {
      try {
        const key = await getTrailerKey(item.id, item.mediaType);
        setTrailerKey(key);
        setPlaying(Boolean(key));
      } catch {
        setTrailerKey(null);
      }
    }, 1000);

    return () => {
      clearTimeout(timerRef.current);
      setPlaying(false);
    };
  }, [active, item.id, item.mediaType]);

  if (!playing || !trailerKey) return null;

  return (
    <div className={styles.preview} aria-hidden="true">
      <iframe
        src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=1&controls=0&modestbranding=1&rel=0`}
        title={`${item.title} trailer preview`}
        allow="autoplay; encrypted-media"
        loading="lazy"
      />
    </div>
  );
}

export default memo(VideoPreviewComponent);
