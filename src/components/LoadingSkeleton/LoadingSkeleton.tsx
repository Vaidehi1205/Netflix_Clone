import styles from './LoadingSkeleton.module.css';

export function HeroBannerSkeleton() {
  return (
    <header className={`hero ${styles.heroSkeleton}`} aria-hidden="true">
      <div className={styles.heroContent}>
        <div className={`${styles.shimmer} ${styles.heroTitle}`} />
        <div className={`${styles.shimmer} ${styles.heroDesc}`} />
        <div className={`${styles.shimmer} ${styles.heroDesc} ${styles.short}`} />
        <div className={styles.heroButtons}>
          <div className={`${styles.shimmer} ${styles.btn}`} />
          <div className={`${styles.shimmer} ${styles.btn}`} />
        </div>
      </div>
    </header>
  );
}

export function MovieRowSkeleton({ title }: { title?: string }) {
  return (
    <div className="container">
      <section className="content-section" aria-busy="true" aria-label={title ?? 'Loading content'}>
        <div className="section-header">
          <div className={`${styles.shimmer} ${styles.rowTitle}`} />
        </div>
        <div className={styles.rowCards}>
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </section>
    </div>
  );
}

export function CardSkeleton() {
  return <div className={`${styles.shimmer} ${styles.card}`} aria-hidden="true" />;
}

export function SearchResultsSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className={styles.searchSkeleton} aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={styles.searchItem}>
          <div className={`${styles.shimmer} ${styles.searchThumb}`} />
          <div className={`${styles.shimmer} ${styles.searchText}`} />
        </div>
      ))}
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className={styles.profileSkeleton} aria-busy="true">
      <div className={`${styles.shimmer} ${styles.profileAvatar}`} />
      <div className={`${styles.shimmer} ${styles.profileName}`} />
      <div className={styles.profileGrid}>
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className={`${styles.shimmer} ${styles.settingCard}`} />
        ))}
      </div>
    </div>
  );
}

export function PageLoader() {
  return (
    <div className={styles.pageLoader} role="status" aria-label="Loading">
      <div className={styles.spinner} />
      <span>Loading…</span>
    </div>
  );
}
