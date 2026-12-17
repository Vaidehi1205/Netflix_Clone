import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { ProfileProvider } from '@/contexts/ProfileContext';
import { UserProvider } from '@/contexts/UserContext';
import Navbar from '@/components/Navbar/Navbar';
import ProfileSelector from '@/components/ProfileSelector/ProfileSelector';
import { PageLoader } from '@/components/LoadingSkeleton/LoadingSkeleton';

const Home = lazy(() => import('@/pages/Home/Home'));
const Movies = lazy(() => import('@/pages/Movies/Movies'));
const TVShows = lazy(() => import('@/pages/TVShows/TVShows'));
const Search = lazy(() => import('@/pages/Search/Search'));
const Trending = lazy(() => import('@/pages/Trending/Trending'));
const MyList = lazy(() => import('@/pages/MyList/MyList'));
const Profile = lazy(() => import('@/pages/Profile/Profile'));
const ContinueWatching = lazy(() => import('@/pages/ContinueWatching/ContinueWatching'));
const RecentlyAdded = lazy(() => import('@/pages/RecentlyAdded/RecentlyAdded'));
const NewPopular = lazy(() => import('@/pages/NewPopular/NewPopular'));
const Login = lazy(() => import('@/pages/Login/Login'));
const Register = lazy(() => import('@/pages/Register/Register'));

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <Suspense fallback={<PageLoader />}>{children}</Suspense>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ProfileProvider>
          <UserProvider>
            <Routes>
              <Route path="/login" element={<Suspense fallback={<PageLoader />}><Login /></Suspense>} />
              <Route path="/register" element={<Suspense fallback={<PageLoader />}><Register /></Suspense>} />
              <Route path="/profiles" element={<ProfileSelector />} />

              <Route path="/" element={<AppLayout><Home /></AppLayout>} />
              <Route path="/movies" element={<AppLayout><Movies /></AppLayout>} />
              <Route path="/tv-shows" element={<AppLayout><TVShows /></AppLayout>} />
              <Route path="/search" element={<AppLayout><Search /></AppLayout>} />
              <Route path="/trending" element={<AppLayout><Trending /></AppLayout>} />
              <Route path="/new-popular" element={<AppLayout><NewPopular /></AppLayout>} />
              <Route path="/recently-added" element={<AppLayout><RecentlyAdded /></AppLayout>} />

              <Route path="/my-list" element={<AppLayout><MyList /></AppLayout>} />
              <Route path="/continue-watching" element={<AppLayout><ContinueWatching /></AppLayout>} />
              <Route path="/profile" element={<AppLayout><Profile /></AppLayout>} />

              {/* Legacy route redirects */}
              <Route path="/list" element={<Navigate to="/my-list" replace />} />
              <Route path="/new" element={<Navigate to="/new-popular" replace />} />
              <Route path="/tvshow" element={<Navigate to="/tv-shows" replace />} />
              <Route path="/profile-details" element={<Navigate to="/profile" replace />} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </UserProvider>
        </ProfileProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
