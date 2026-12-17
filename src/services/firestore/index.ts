import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  getDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/services/firebase';
import type {
  WatchlistItem,
  WatchHistoryItem,
  UserProfile,
  UserPreferences,
  SearchHistoryItem,
  MediaItem,
} from '@/types';
import { generateId } from '@/utils';

const LOCAL_PREFIX = 'netflix_clone_';

function localKey(userId: string, profileId: string, type: string): string {
  return `${LOCAL_PREFIX}${userId}_${profileId}_${type}`;
}

function readLocal<T>(key: string): T[] {
  try {
    return JSON.parse(localStorage.getItem(key) ?? '[]') as T[];
  } catch {
    return [];
  }
}

function writeLocal<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

function profilePath(userId: string, profileId: string) {
  return `users/${userId}/profiles/${profileId}`;
}

export async function ensureDefaultProfile(userId: string): Promise<UserProfile> {
  const defaultProfile: UserProfile = {
    id: 'default',
    name: 'Profile 1',
    avatar: 'https://upload.wikimedia.org/wikipedia/commons/0/0b/Netflix-avatar.png',
    isKids: false,
    createdAt: new Date().toISOString(),
  };

  if (!isFirebaseConfigured || !db) return defaultProfile;

  const ref = doc(db, profilePath(userId, 'default'));
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, defaultProfile);
  }
  return defaultProfile;
}

export function subscribeProfiles(
  userId: string,
  callback: (profiles: UserProfile[]) => void,
): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    callback([
      {
        id: 'default',
        name: 'Profile 1',
        avatar: 'https://upload.wikimedia.org/wikipedia/commons/0/0b/Netflix-avatar.png',
        isKids: false,
        createdAt: new Date().toISOString(),
      },
    ]);
    return () => {};
  }

  const q = query(collection(db, `users/${userId}/profiles`), orderBy('createdAt'));
  return onSnapshot(q, (snap) => {
    const profiles = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as UserProfile);
    callback(profiles.length ? profiles : []);
  });
}

export async function saveProfile(userId: string, profile: UserProfile): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const key = localKey(userId, 'profiles', 'list');
    const profiles = readLocal<UserProfile>(key);
    const idx = profiles.findIndex((p) => p.id === profile.id);
    if (idx >= 0) profiles[idx] = profile;
    else profiles.push(profile);
    writeLocal(key, profiles);
    return;
  }
  await setDoc(doc(db, profilePath(userId, profile.id)), profile, { merge: true });
}

export async function deleteProfile(userId: string, profileId: string): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  await deleteDoc(doc(db, profilePath(userId, profileId)));
}

export function subscribeWatchlist(
  userId: string,
  profileId: string,
  callback: (items: WatchlistItem[]) => void,
): Unsubscribe {
  const key = localKey(userId, profileId, 'watchlist');

  if (!isFirebaseConfigured || !db) {
    callback(readLocal<WatchlistItem>(key));
    const handler = () => callback(readLocal<WatchlistItem>(key));
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }

  const q = query(
    collection(db, `${profilePath(userId, profileId)}/watchlist`),
    orderBy('addedAt', 'desc'),
  );
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => d.data() as WatchlistItem));
  });
}

export async function addToWatchlist(
  userId: string,
  profileId: string,
  item: MediaItem,
): Promise<void> {
  const watchItem: WatchlistItem = { ...item, addedAt: new Date().toISOString() };
  const key = localKey(userId, profileId, 'watchlist');

  if (!isFirebaseConfigured || !db) {
    const list = readLocal<WatchlistItem>(key);
    if (!list.some((i) => i.id === item.id && i.mediaType === item.mediaType)) {
      writeLocal(key, [watchItem, ...list]);
    }
    return;
  }

  await setDoc(
    doc(db, `${profilePath(userId, profileId)}/watchlist/${item.mediaType}_${item.id}`),
    watchItem,
  );
}

export async function removeFromWatchlist(
  userId: string,
  profileId: string,
  item: MediaItem,
): Promise<void> {
  const key = localKey(userId, profileId, 'watchlist');

  if (!isFirebaseConfigured || !db) {
    writeLocal(
      key,
      readLocal<WatchlistItem>(key).filter(
        (i) => !(i.id === item.id && i.mediaType === item.mediaType),
      ),
    );
    return;
  }

  await deleteDoc(
    doc(db, `${profilePath(userId, profileId)}/watchlist/${item.mediaType}_${item.id}`),
  );
}

export function subscribeHistory(
  userId: string,
  profileId: string,
  callback: (items: WatchHistoryItem[]) => void,
): Unsubscribe {
  const key = localKey(userId, profileId, 'history');

  if (!isFirebaseConfigured || !db) {
    callback(readLocal<WatchHistoryItem>(key));
    const handler = () => callback(readLocal<WatchHistoryItem>(key));
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }

  const q = query(
    collection(db, `${profilePath(userId, profileId)}/history`),
    orderBy('lastWatched', 'desc'),
  );
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => d.data() as WatchHistoryItem));
  });
}

export async function updateWatchProgress(
  userId: string,
  profileId: string,
  item: MediaItem,
  timestamp: number,
  percentage: number,
): Promise<void> {
  const historyItem: WatchHistoryItem = {
    ...item,
    timestamp,
    percentage,
    lastWatched: new Date().toISOString(),
  };
  const key = localKey(userId, profileId, 'history');

  if (!isFirebaseConfigured || !db) {
    const list = readLocal<WatchHistoryItem>(key).filter(
      (i) => !(i.id === item.id && i.mediaType === item.mediaType),
    );
    writeLocal(key, [historyItem, ...list]);
    return;
  }

  await setDoc(
    doc(db, `${profilePath(userId, profileId)}/history/${item.mediaType}_${item.id}`),
    historyItem,
    { merge: true },
  );
}

export function subscribePreferences(
  userId: string,
  callback: (prefs: UserPreferences) => void,
): Unsubscribe {
  const defaultPrefs: UserPreferences = {
    favoriteGenres: [],
    region: 'IN',
    maturityRating: 'all',
  };

  if (!isFirebaseConfigured || !db) {
    const stored = localStorage.getItem(localKey(userId, 'global', 'preferences'));
    callback(stored ? (JSON.parse(stored) as UserPreferences) : defaultPrefs);
    return () => {};
  }

  const ref = doc(db, `users/${userId}/preferences/default`);
  return onSnapshot(ref, (snap) => {
    callback(snap.exists() ? (snap.data() as UserPreferences) : defaultPrefs);
  });
}

export async function savePreferences(userId: string, prefs: UserPreferences): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    localStorage.setItem(localKey(userId, 'global', 'preferences'), JSON.stringify(prefs));
    return;
  }
  await setDoc(doc(db, `users/${userId}/preferences/default`), prefs, { merge: true });
}

export function getSearchHistory(userId: string): SearchHistoryItem[] {
  return readLocal<SearchHistoryItem>(localKey(userId, 'global', 'searchHistory'));
}

export function addSearchHistory(userId: string, query: string): void {
  const sanitized = query.trim().slice(0, 100);
  if (!sanitized) return;
  const key = localKey(userId, 'global', 'searchHistory');
  const history = readLocal<SearchHistoryItem>(key).filter((h) => h.query !== sanitized);
  writeLocal(key, [{ query: sanitized, searchedAt: new Date().toISOString() }, ...history].slice(0, 10));
}

export function createProfile(name: string, avatar: string, isKids: boolean): UserProfile {
  return {
    id: generateId(),
    name: name.slice(0, 50),
    avatar,
    isKids,
    createdAt: new Date().toISOString(),
  };
}
