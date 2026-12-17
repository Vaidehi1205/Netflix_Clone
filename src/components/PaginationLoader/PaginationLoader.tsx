import { memo } from 'react';
import styles from './PaginationLoader.module.css';

interface PaginationLoaderProps {
  loading: boolean;
  error?: string | null;
}

function PaginationLoaderComponent({ loading, error }: PaginationLoaderProps) {
  if (error) {
    return (
      <div className={styles.error} role="alert">
        <p>{error}</p>
        <p className={styles.hint}>Scroll up to retry or refresh the page.</p>
      </div>
    );
  }

  if (!loading) return <div className={styles.sentinel} aria-hidden="true" />;

  return (
    <div className={styles.loader} role="status" aria-label="Loading more content">
      <div className={styles.spinner} />
      <span>Loading more…</span>
    </div>
  );
}

export default memo(PaginationLoaderComponent);
