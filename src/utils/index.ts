import type { MediaItem, MediaType, TmdbMovie } from '@/types';

const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

export function getPosterUrl(path: string | null, size: 'w185' | 'w342' | 'w500' | 'w780' | 'original' = 'w500'): string {
  if (!path) return '/placeholder-poster.svg';
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

export function getBackdropUrl(path: string | null, size: 'w780' | 'w1280' | 'original' = 'w1280'): string {
  if (!path) return '/placeholder-backdrop.svg';
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

export function mapTmdbToMedia(item: TmdbMovie, mediaType?: MediaType): MediaItem {
  const type: MediaType =
    mediaType ?? (item.media_type === 'tv' || item.first_air_date ? 'tv' : 'movie');

  return {
    id: item.id,
    title: item.title ?? item.name ?? 'Untitled',
    overview: item.overview ?? '',
    posterPath: item.poster_path,
    backdropPath: item.backdrop_path,
    mediaType: type,
    voteAverage: item.vote_average ?? 0,
    releaseDate: item.release_date ?? item.first_air_date ?? '',
    genreIds: item.genre_ids ?? [],
    adult: item.adult,
  };
}

export function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, '')
    .slice(0, 200);
}

export function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (m) => map[m] ?? m);
}

export function formatYear(date: string): string {
  if (!date) return '';
  return date.slice(0, 4);
}

export function getMediaBadges(item: MediaItem): string[] {
  const badges: string[] = [];
  const year = formatYear(item.releaseDate);
  if (year) badges.push(year);
  if (item.voteAverage >= 7) badges.push('Top Rated');
  badges.push(item.mediaType === 'tv' ? 'Series' : 'Movie');
  if (item.voteAverage > 0) badges.push(`${Math.round(item.voteAverage * 10)}% Match`);
  return badges.slice(0, 3);
}

export function isRecentlyReleased(date: string, days = 30): boolean {
  if (!date) return false;
  const release = new Date(date);
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  return release >= cutoff;
}

export function debounce<T extends (...args: never[]) => void>(fn: T, delay: number): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export function generateId(): string {
  return crypto.randomUUID();
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
