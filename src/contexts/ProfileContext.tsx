import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { UserProfile } from '@/types';
import {
  subscribeProfiles,
  saveProfile,
  createProfile,
  ensureDefaultProfile,
} from '@/services/firestore';
import { useAuthContext } from './AuthContext';

interface ProfileContextValue {
  profiles: UserProfile[];
  activeProfile: UserProfile | null;
  loading: boolean;
  selectProfile: (profile: UserProfile) => void;
  addProfile: (name: string, avatar: string, isKids: boolean) => Promise<void>;
  updateProfile: (profile: UserProfile) => Promise<void>;
  clearActiveProfile: () => void;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);
const ACTIVE_PROFILE_KEY = 'netflix_active_profile';

export function ProfileProvider({ children }: { children: ReactNode }) {
  const { user } = useAuthContext();
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [activeProfile, setActiveProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const userId = user?.uid ?? 'anonymous';

  useEffect(() => {
    if (!user) {
      setProfiles([]);
      setActiveProfile(null);
      setLoading(false);
      return;
    }

    let unsub: (() => void) | undefined;

    ensureDefaultProfile(userId).then(() => {
      unsub = subscribeProfiles(userId, (loaded) => {
        setProfiles(loaded);
        setLoading(false);

        const storedId = localStorage.getItem(`${ACTIVE_PROFILE_KEY}_${userId}`);
        const stored = loaded.find((p) => p.id === storedId);
        if (stored) {
          setActiveProfile(stored);
        } else if (loaded.length === 1) {
          setActiveProfile(loaded[0]);
          localStorage.setItem(`${ACTIVE_PROFILE_KEY}_${userId}`, loaded[0].id);
        }
      });
    });

    return () => {
      unsub?.();
    };
  }, [user, userId]);

  const selectProfile = useCallback(
    (profile: UserProfile) => {
      setActiveProfile(profile);
      localStorage.setItem(`${ACTIVE_PROFILE_KEY}_${userId}`, profile.id);
    },
    [userId],
  );

  const addProfile = useCallback(
    async (name: string, avatar: string, isKids: boolean) => {
      const profile = createProfile(name, avatar, isKids);
      await saveProfile(userId, profile);
    },
    [userId],
  );

  const updateProfile = useCallback(
    async (profile: UserProfile) => {
      await saveProfile(userId, profile);
      if (activeProfile?.id === profile.id) {
        setActiveProfile(profile);
      }
    },
    [userId, activeProfile],
  );

  const clearActiveProfile = useCallback(() => {
    setActiveProfile(null);
    localStorage.removeItem(`${ACTIVE_PROFILE_KEY}_${userId}`);
  }, [userId]);

  const value = useMemo(
    () => ({
      profiles,
      activeProfile,
      loading,
      selectProfile,
      addProfile,
      updateProfile,
      clearActiveProfile,
    }),
    [profiles, activeProfile, loading, selectProfile, addProfile, updateProfile, clearActiveProfile],
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfileContext() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfileContext must be used within ProfileProvider');
  return ctx;
}
