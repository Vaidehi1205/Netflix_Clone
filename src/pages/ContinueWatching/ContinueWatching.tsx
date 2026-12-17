import { Link } from 'react-router-dom';
import { Helmet } from '@/components/Helmet/Helmet';
import MovieCard from '@/components/MovieCard/MovieCard';
import { useUserContext } from '@/contexts/UserContext';
import styles from './ContinueWatching.module.css';

export default function ContinueWatching() {
  const { history, updateProgress } = useUserContext();
  const items = history.filter((h) => h.percentage > 0 && h.percentage < 95);

  return (
    <>
      <Helmet title="Continue Watching | Netflix Clone" />
      <main className={styles.main}>
        <h1 className={styles.title}>Continue Watching</h1>

        {items.length === 0 ? (
          <div className={styles.empty}>
            <i className="fas fa-play-circle" aria-hidden="true" />
            <p>Nothing to continue yet.</p>
            <Link to="/">Browse titles</Link>
          </div>
        ) : (
          <div className={styles.grid} role="list">
            {items.map((item) => (
              <div key={`${item.mediaType}-${item.id}`} className={styles.item}>
                <MovieCard item={item} showProgress={item.percentage} />
                <div className={styles.actions}>
                  <button
                    type="button"
                    className="btn btn-play"
                    aria-label={`Resume ${item.title}`}
                    onClick={() => updateProgress(item, item.timestamp, Math.min(item.percentage + 10, 100))}
                  >
                    <i className="fa fa-play" aria-hidden="true" />
                    Resume
                  </button>
                  <div
                    className={styles.progressBar}
                    role="progressbar"
                    aria-valuenow={item.percentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div className={styles.progressFill} style={{ width: `${item.percentage}%` }} />
                  </div>
                  <span className={styles.percent}>{Math.round(item.percentage)}% watched</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
