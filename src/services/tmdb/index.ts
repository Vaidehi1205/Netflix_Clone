import type { MediaItem, MediaType, TmdbMovie, TmdbPaginatedResponse, TmdbVideo } from '@/types';
import { mapTmdbToMedia } from '@/utils';

const API_KEY = import.meta.env.VITE_TMDB_API_KEY as string;
const BASE_URL = 'https://api.themoviedb.org/3';
const REGION = 'IN';

interface FetchOptions {
  page?: number;
  region?: string;
}

async function tmdbFetch<T>(endpoint: string, params: Record<string, string | number> = {}): Promise<T> {
  if (!API_KEY) {
    throw new Error('TMDB API key is not configured. Set VITE_TMDB_API_KEY in your .env file.');
  }

  const url = new URL(`${BASE_URL}${endpoint}`);
  url.searchParams.set('api_key', API_KEY);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, String(v)));

  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error(`TMDB request failed: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

function toMediaList(results: TmdbMovie[], type?: MediaType): MediaItem[] {
  return results.map((r) => mapTmdbToMedia(r, type));
}

export async function getTrending(timeWindow: 'day' | 'week' = 'day', page = 1): Promise<MediaItem[]> {
  const data = await tmdbFetch<TmdbPaginatedResponse<TmdbMovie>>(`/trending/all/${timeWindow}`, { page });
  return toMediaList(data.results);
}

export async function getPopularMovies(page = 1): Promise<MediaItem[]> {
  const data = await tmdbFetch<TmdbPaginatedResponse<TmdbMovie>>('/movie/popular', { page, region: REGION });
  return toMediaList(data.results, 'movie');
}

export async function getPopularTV(page = 1): Promise<MediaItem[]> {
  const data = await tmdbFetch<TmdbPaginatedResponse<TmdbMovie>>('/tv/popular', { page });
  return toMediaList(data.results, 'tv');
}

export async function getTopRatedMovies(page = 1): Promise<MediaItem[]> {
  const data = await tmdbFetch<TmdbPaginatedResponse<TmdbMovie>>('/movie/top_rated', { page, region: REGION });
  return toMediaList(data.results, 'movie');
}

export async function getUpcomingMovies(page = 1): Promise<MediaItem[]> {
  const data = await tmdbFetch<TmdbPaginatedResponse<TmdbMovie>>('/movie/upcoming', { page, region: REGION });
  return toMediaList(data.results, 'movie');
}

export async function getPopularInIndia(page = 1): Promise<MediaItem[]> {
  const data = await tmdbFetch<TmdbPaginatedResponse<TmdbMovie>>('/discover/movie', {
    page,
    region: REGION,
    with_origin_country: 'IN',
    sort_by: 'popularity.desc',
  });
  return toMediaList(data.results, 'movie');
}

export async function getNowPlaying(page = 1): Promise<MediaItem[]> {
  const data = await tmdbFetch<TmdbPaginatedResponse<TmdbMovie>>('/movie/now_playing', {
    page,
    region: REGION,
  });
  return toMediaList(data.results, 'movie');
}

export async function getRecentlyAdded(page = 1): Promise<MediaItem[]> {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const dateStr = thirtyDaysAgo.toISOString().split('T')[0];

  const data = await tmdbFetch<TmdbPaginatedResponse<TmdbMovie>>('/discover/movie', {
    page,
    'primary_release_date.gte': dateStr,
    sort_by: 'primary_release_date.desc',
    region: REGION,
  });
  return toMediaList(data.results, 'movie');
}

export async function discoverByGenre(
  genreId: number,
  mediaType: MediaType,
  page = 1,
): Promise<MediaItem[]> {
  const endpoint = mediaType === 'movie' ? '/discover/movie' : '/discover/tv';
  const data = await tmdbFetch<TmdbPaginatedResponse<TmdbMovie>>(endpoint, {
    page,
    with_genres: genreId,
    sort_by: 'popularity.desc',
    region: REGION,
  });
  return toMediaList(data.results, mediaType);
}

export async function discoverByGenres(
  genreIds: number[],
  mediaType: MediaType,
  page = 1,
): Promise<MediaItem[]> {
  if (!genreIds.length) {
    return mediaType === 'movie' ? getPopularMovies(page) : getPopularTV(page);
  }
  const endpoint = mediaType === 'movie' ? '/discover/movie' : '/discover/tv';
  const data = await tmdbFetch<TmdbPaginatedResponse<TmdbMovie>>(endpoint, {
    page,
    with_genres: genreIds.join(','),
    sort_by: 'popularity.desc',
    region: REGION,
  });
  return toMediaList(data.results, mediaType);
}

export async function searchMulti(query: string, page = 1): Promise<MediaItem[]> {
  if (!query.trim()) return [];
  const data = await tmdbFetch<TmdbPaginatedResponse<TmdbMovie>>('/search/multi', {
    query: query.trim(),
    page,
    include_adult: 0,
  });
  return data.results
    .filter((r) => r.media_type === 'movie' || r.media_type === 'tv' || r.title || r.name)
    .map((r) => mapTmdbToMedia(r));
}

export async function getMovieDetails(id: number, mediaType: MediaType): Promise<MediaItem> {
  const endpoint = mediaType === 'movie' ? `/movie/${id}` : `/tv/${id}`;
  const data = await tmdbFetch<TmdbMovie>(endpoint);
  return mapTmdbToMedia(data, mediaType);
}

export async function getVideos(id: number, mediaType: MediaType): Promise<TmdbVideo[]> {
  const endpoint = mediaType === 'movie' ? `/movie/${id}/videos` : `/tv/${id}/videos`;
  const data = await tmdbFetch<{ results: TmdbVideo[] }>(endpoint);
  return data.results.filter((v) => v.site === 'YouTube');
}

export async function getTrailerKey(id: number, mediaType: MediaType): Promise<string | null> {
  const videos = await getVideos(id, mediaType);
  const trailer =
    videos.find((v) => v.type === 'Trailer' && v.official) ??
    videos.find((v) => v.type === 'Trailer') ??
    videos.find((v) => v.type === 'Teaser');
  return trailer?.key ?? null;
}

export async function getSimilar(id: number, mediaType: MediaType): Promise<MediaItem[]> {
  const endpoint = mediaType === 'movie' ? `/movie/${id}/similar` : `/tv/${id}/similar`;
  const data = await tmdbFetch<TmdbPaginatedResponse<TmdbMovie>>(endpoint, { page: 1 });
  return toMediaList(data.results, mediaType);
}

export async function getRecommendations(id: number, mediaType: MediaType): Promise<MediaItem[]> {
  const endpoint = mediaType === 'movie' ? `/movie/${id}/recommendations` : `/tv/${id}/recommendations`;
  const data = await tmdbFetch<TmdbPaginatedResponse<TmdbMovie>>(endpoint, { page: 1 });
  return toMediaList(data.results, mediaType);
}

export async function getHeroFeatured(): Promise<MediaItem | null> {
  const trending = await getTrending('day', 1);
  return trending[0] ?? null;
}

export function isTmdbConfigured(): boolean {
  return Boolean(API_KEY);
}

export type { FetchOptions };
