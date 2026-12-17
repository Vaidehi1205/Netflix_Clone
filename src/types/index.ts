export type MediaType = 'movie' | 'tv';

export interface MediaItem {
  id: number;
  title: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  mediaType: MediaType;
  voteAverage: number;
  releaseDate: string;
  genreIds: number[];
  adult?: boolean;
}

export interface WatchlistItem extends MediaItem {
  addedAt: string;
}

export interface WatchHistoryItem extends MediaItem {
  timestamp: number;
  percentage: number;
  lastWatched: string;
  duration?: number;
}

export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  isKids: boolean;
  createdAt: string;
}

export interface UserPreferences {
  favoriteGenres: number[];
  region: string;
  maturityRating: string;
}

export interface SearchHistoryItem {
  query: string;
  searchedAt: string;
}

export interface TmdbPaginatedResponse<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

export interface TmdbMovie {
  id: number;
  title?: string;
  name?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  media_type?: string;
  vote_average: number;
  release_date?: string;
  first_air_date?: string;
  genre_ids: number[];
  adult?: boolean;
}

export interface TmdbVideo {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
}

export interface Genre {
  id: number;
  name: string;
}

export const GENRES: Genre[] = [
  { id: 28, name: 'Action' },
  { id: 35, name: 'Comedy' },
  { id: 18, name: 'Drama' },
  { id: 27, name: 'Horror' },
  { id: 10749, name: 'Romance' },
  { id: 16, name: 'Animation' },
  { id: 53, name: 'Thriller' },
  { id: 99, name: 'Documentary' },
];

export const AVATARS = [
  'https://upload.wikimedia.org/wikipedia/commons/0/0b/Netflix-avatar.png',
  'https://upload.wikimedia.org/wikipedia/commons/7/7e/Circle-icons-profile.svg',
  'https://upload.wikimedia.org/wikipedia/commons/9/99/Sample_User_Icon.png',
  'https://upload.wikimedia.org/wikipedia/commons/1/12/User_icon_2.svg',
];

export const NETFLIX_LOGO =
  'https://imgs.search.brave.com/yhP9iiBh7XrH6mZGvSJOcHUJMPgthZV3ecYV2ZbKGuI/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pLnBp/bmltZy5jb20vb3Jp/Z2luYWxzL2VhLzE2/L2ZkL2VhMTZmZGJj/ODE4NjViOWFhNjM3/MjI4YWIxMzU3OTJi/LmpwZw';
