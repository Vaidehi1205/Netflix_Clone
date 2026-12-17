import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  type User,
} from 'firebase/auth';
import { auth, checkRateLimit, googleProvider, isFirebaseConfigured, resetRateLimit } from '@/services/firebase';
import { sanitizeInput } from '@/utils';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isConfigured: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const GUEST_USER_KEY = 'netflix_guest_mode';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      const guest = localStorage.getItem(GUEST_USER_KEY);
      if (guest) {
        setUser(JSON.parse(guest) as User);
      }
      setLoading(false);
      return;
    }

    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
    return unsub;
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const cleanEmail = sanitizeInput(email);
    if (!checkRateLimit(cleanEmail)) {
      throw new Error('Too many login attempts. Please try again in 15 minutes.');
    }
    if (!auth) {
      const guestUser = {
        uid: 'guest_' + cleanEmail.replace(/[^a-z0-9]/gi, ''),
        email: cleanEmail,
        displayName: cleanEmail.split('@')[0],
      } as User;
      localStorage.setItem(GUEST_USER_KEY, JSON.stringify(guestUser));
      setUser(guestUser);
      resetRateLimit(cleanEmail);
      return;
    }
    await signInWithEmailAndPassword(auth, cleanEmail, password);
    resetRateLimit(cleanEmail);
  }, []);

  const register = useCallback(async (email: string, password: string) => {
    const cleanEmail = sanitizeInput(email);
    if (password.length < 6) throw new Error('Password must be at least 6 characters.');
    if (!auth) {
      await login(cleanEmail, password);
      return;
    }
    await createUserWithEmailAndPassword(auth, cleanEmail, password);
  }, [login]);

  const loginWithGoogle = useCallback(async () => {
    if (!auth) {
      const guestUser = {
        uid: 'guest_google',
        email: 'guest@gmail.com',
        displayName: 'Guest User',
      } as User;
      localStorage.setItem(GUEST_USER_KEY, JSON.stringify(guestUser));
      setUser(guestUser);
      return;
    }
    await signInWithPopup(auth, googleProvider);
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    const cleanEmail = sanitizeInput(email);
    if (!auth) throw new Error('Firebase is not configured.');
    await sendPasswordResetEmail(auth, cleanEmail);
  }, []);

  const logout = useCallback(async () => {
    localStorage.removeItem(GUEST_USER_KEY);
    if (auth) await signOut(auth);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isConfigured: isFirebaseConfigured,
      login,
      register,
      loginWithGoogle,
      resetPassword,
      logout,
    }),
    [user, loading, login, register, loginWithGoogle, resetPassword, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used within AuthProvider');
  return ctx;
}
