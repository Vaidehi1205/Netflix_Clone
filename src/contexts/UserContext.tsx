import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { WatchlistItem, WatchHistoryItem, UserPreferences, MediaItem } from '@/types';
import {
  subscribeWatchlist,
  subscribeHistory,
  subscribePreferences,
  addToWatchlist as fsAdd,
  removeFromWatchlist as fsRemove,
  updateWatchProgress as fsUpdateProgress,
  savePreferences,
} from '@/services/firestore';
import { useAuthContext } from './AuthContext';
import { useProfileContext } from './ProfileContext';

interface UserContextValue {
  watchlist: WatchlistItem[];
  history: WatchHistoryItem[];
  preferences: UserPreferences;
  isInWatchlist: (item: MediaItem) => boolean;
  addToWatchlist: (item: MediaItem) => Promise<void>;
  removeFromWatchlist: (item: MediaItem) => Promise<void>;
  updateProgress: (item: MediaItem, timestamp: number, percentage: number) => Promise<void>;
  updatePreferences: (prefs: Partial<UserPreferences>) => Promise<void>;
}

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
  const { user } = useAuthContext();
  const { activeProfile } = useProfileContext();
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [history, setHistory] = useState<WatchHistoryItem[]>([]);
  const [preferences, setPreferences] = useState<UserPreferences>({
    favoriteGenres: [],
    region: 'IN',
    maturityRating: 'all',
  });

  const userId = user?.uid ?? 'anonymous';
  const profileId = activeProfile?.id ?? 'default';

  useEffect(() => {
    const unsubWatch = subscribeWatchlist(userId, profileId, setWatchlist);
    const unsubHistory = subscribeHistory(userId, profileId, setHistory);
    return () => {
      unsubWatch();
      unsubHistory();
    };
  }, [userId, profileId]);

  useEffect(() => {
    const unsub = subscribePreferences(userId, setPreferences);
    return unsub;
  }, [userId]);

  const isInWatchlist = useCallback(
    (item: MediaItem) =>
      watchlist.some((w) => w.id === item.id && w.mediaType === item.mediaType),
    [watchlist],
  );

  const addToWatchlist = useCallback(
    async (item: MediaItem) => {
      await fsAdd(userId, profileId, item);
    },
    [userId, profileId],
  );

  const removeFromWatchlist = useCallback(
    async (item: MediaItem) => {
      await fsRemove(userId, profileId, item);
    },
    [userId, profileId],
  );

  const updateProgress = useCallback(
    async (item: MediaItem, timestamp: number, percentage: number) => {
      await fsUpdateProgress(userId, profileId, item, timestamp, percentage);
    },
    [userId, profileId],
  );

  const updatePreferences = useCallback(
    async (prefs: Partial<UserPreferences>) => {
      const updated = { ...preferences, ...prefs };
      await savePreferences(userId, updated);
      setPreferences(updated);
    },
    [userId, preferences],
  );

  const value = useMemo(
    () => ({
      watchlist,
      history,
      preferences,
      isInWatchlist,
      addToWatchlist,
      removeFromWatchlist,
      updateProgress,
      updatePreferences,
    }),
    [watchlist, history, preferences, isInWatchlist, addToWatchlist, removeFromWatchlist, updateProgress, updatePreferences],
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUserContext() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUserContext must be used within UserProvider');
  return ctx;
}
