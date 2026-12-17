<<<<<<< HEAD
# Netflix_Clone
Created with CodeSandbox
=======
# Netflix Clone — Production React App

A modern, production-ready Netflix clone built with **React 19**, **Vite**, **TypeScript**, **Firebase**, and the **TMDB API**. This project migrates the original static HTML/CSS clone into a scalable single-page application while preserving the Netflix visual identity, layout, and responsiveness.

## Features

- **Dynamic content** from TMDB (trending, popular, top rated, India region, new releases)
- **Firebase Authentication** — email/password, Google sign-in, forgot password, persistent sessions
- **Firestore sync** — watchlist, watch history, profiles, preferences (with localStorage fallback)
- **Netflix-style UX** — hero banners, horizontal rows, hover card overlays, trailer previews
- **Search** — debounced instant suggestions, keyboard navigation, search history
- **Genre filters** — multi-select with shareable URL query parameters
- **Infinite scroll** — Movies, TV Shows, and Search pages
- **User profiles** — multiple profiles per account, kids mode, avatar selection
- **Personalized rows** — recommendations based on watch history and watchlist
- **Continue Watching** — progress bars synced to Firestore
- **Accessibility** — WCAG AA patterns, keyboard nav, ARIA labels, reduced motion
- **Performance** — route lazy loading, code splitting, memoization, lazy images

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, Vite, TypeScript, React Router |
| State | Context API |
| Styling | CSS Modules + preserved global Netflix CSS |
| Animation | Framer Motion |
| Auth & DB | Firebase Auth, Firestore |
| Content API | TMDB |
| Hosting | Firebase Hosting, Vercel |

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy the example file and add your keys:

```bash
cp .env.example .env
```

**TMDB (required):**

1. Create an account at [themoviedb.org](https://www.themoviedb.org/signup)
2. Go to **Settings → API** and request an API key
3. Set `VITE_TMDB_API_KEY` in `.env`

**Firebase (optional but recommended for production):**

See [Firebase Setup](#firebase-setup) below.

### 3. Run development server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### 4. Build for production

```bash
npm run build
npm run preview
```

## Firebase Setup

1. Create a project at [Firebase Console](https://console.firebase.google.com/)
2. Enable **Authentication** → Email/Password and Google providers
3. Create a **Firestore Database** (production mode)
4. Deploy security rules:

```bash
firebase deploy --only firestore:rules
```

5. Register a **Web App** and copy config values into `.env`
6. Enable **Firestore offline persistence** (enabled automatically in app)

### Deploy to Firebase Hosting

```bash
npm run build
firebase init hosting   # select dist as public directory, configure as SPA
firebase deploy
```

## Deploy to Vercel

1. Push your repo to GitHub
2. Import project at [vercel.com](https://vercel.com)
3. Add environment variables from `.env.example`
4. Deploy — `vercel.json` handles SPA routing

```bash
npx vercel --prod
```

## Project Structure

```
src/
├── components/     # Reusable UI (Navbar, MovieCard, SearchBar, etc.)
├── pages/          # Route-level pages
├── services/       # Firebase, Firestore, TMDB integrations
├── hooks/          # useDebounce, useInfiniteScroll, useRecommendations
├── contexts/       # Auth, User, Profile state
├── utils/          # Helpers, mappers, sanitization
├── styles/         # Global Netflix CSS (migrated from legacy)
└── App.tsx         # Router + lazy-loaded routes
```

## Routes

| Path | Page |
|------|------|
| `/` | Home |
| `/movies` | Movies (infinite scroll + genre filters) |
| `/tv-shows` | TV Shows |
| `/new-popular` | New & Popular |
| `/trending` | Trending sections |
| `/recently-added` | Last 30 days releases |
| `/search?q=` | Search results |
| `/my-list` | Watchlist (auth required) |
| `/continue-watching` | Resume playback |
| `/profiles` | Profile selector |
| `/profile` | Account settings |
| `/login` | Sign in |
| `/register` | Sign up |

Legacy HTML routes redirect automatically (`/list` → `/my-list`, etc.).

## Security

- TMDB API key stored in environment variables (never committed)
- Firestore rules enforce user-scoped read/write access
- Input sanitization on search and profile names
- Client-side auth rate limiting (5 attempts / 15 min)
- XSS prevention via React's default escaping + HTML sanitization utils

## Legacy Code

Original static HTML/CSS/JS files are preserved in the `legacy/` folder for reference. See `MIGRATION.md` for detailed migration notes.

## License

MIT — This is an educational clone, not affiliated with Netflix.
>>>>>>> a5e76f0 (feat: add profile details page styles, user types, utility functions, and Vite configuration)
