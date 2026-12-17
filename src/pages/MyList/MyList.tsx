import { Helmet } from '@/components/Helmet/Helmet';
import { useUserContext } from '@/contexts/UserContext';
import { getPosterUrl } from '@/utils';

export default function MyList() {
  const { watchlist, removeFromWatchlist } = useUserContext();

  return (
    <>
      <Helmet title="My List | Netflix Clone" description="My Netflix Watchlist" />
      <main>
        <h1 className="watchlist-title">
          My <span>List</span>
        </h1>
        <div className="watchlist-container" id="watchlist-container">
          {watchlist.length === 0 ? (
            <div className="watchlist-empty" style={{ gridColumn: '1 / -1' }}>
              <i className="fas fa-film" aria-hidden="true" />
              <p>Your list is empty.</p>
              <p style={{ marginTop: 8, fontSize: 14 }}>
                Browse content and hit <strong>+</strong> to add titles here.
              </p>
            </div>
          ) : (
            watchlist.map((item) => (
              <div key={`${item.mediaType}-${item.id}`} className="movie-card">
                <img
                  src={getPosterUrl(item.posterPath, 'w500')}
                  alt={item.title}
                  loading="lazy"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/placeholder-poster.svg';
                  }}
                />
                <div className="movie-title">{item.title}</div>
                <button
                  type="button"
                  className="remove-btn"
                  title="Remove from My List"
                  aria-label={`Remove ${item.title} from My List`}
                  onClick={() => removeFromWatchlist(item)}
                >
                  ✕
                </button>
              </div>
            ))
          )}
        </div>
      </main>
    </>
  );
}
