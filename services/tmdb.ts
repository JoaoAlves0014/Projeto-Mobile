// TMDB API configuration
// Docs: https://developer.themoviedb.org/docs

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';
const TMDB_BEARER_TOKEN =
  'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI2YTRiNmJmNGQ5YWE4NmMwODA3NWM3YjZkZTJjMTQ3ZSIsIm5iZiI6MTc3NjQ1NDMwMi4yMjQsInN1YiI6IjY5ZTI4YTllNGNlZjdmNmUwMjBkMTA0YyIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.mJyMuA5AwtN-9neRCbf7GowwhnCTzRPhNWPcj8muCGg';

// ─── Image helpers ────────────────────────────────────────────────
export const getPosterUrl = (path: string | null, size: 'w185' | 'w342' | 'w500' | 'original' = 'w342') =>
  path ? `${TMDB_IMAGE_BASE}/${size}${path}` : null;

export const getBackdropUrl = (path: string | null, size: 'w780' | 'w1280' | 'original' = 'w780') =>
  path ? `${TMDB_IMAGE_BASE}/${size}${path}` : null;

// ─── Generic fetch ────────────────────────────────────────────────
async function tmdbFetch<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
  url.searchParams.set('language', 'pt-BR');
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${TMDB_BEARER_TOKEN}`,
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) throw new Error(`TMDB error ${res.status}: ${res.statusText}`);
  return res.json();
}

// ─── Types ────────────────────────────────────────────────────────
export interface TMDBMovie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  popularity: number;
  adult: boolean;
}

export interface TMDBSeries {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  popularity: number;
}

export interface TMDBGenre {
  id: number;
  name: string;
}

export interface TMDBMovieDetail extends TMDBMovie {
  runtime: number;
  genres: TMDBGenre[];
  tagline: string;
  status: string;
  budget: number;
  revenue: number;
  production_companies: { id: number; name: string; logo_path: string | null }[];
  credits?: {
    cast: { id: number; name: string; character: string; profile_path: string | null; order: number }[];
    crew: { id: number; name: string; job: string; profile_path: string | null }[];
  };
}

export interface TMDBSeriesDetail extends TMDBSeries {
  number_of_seasons: number;
  number_of_episodes: number;
  genres: TMDBGenre[];
  tagline: string;
  status: string;
  networks: { id: number; name: string; logo_path: string | null }[];
  credits?: {
    cast: { id: number; name: string; character: string; profile_path: string | null; order: number }[];
  };
}

export interface TMDBPagedResult<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

export interface TMDBVideo {
  id: string;
  iso_639_1: string;
  iso_3166_1: string;
  name: string;
  key: string;
  site: string;
  size: number;
  type: string;
  official: boolean;
  published_at: string;
}

export interface TMDBVideoResult {
  id: number;
  results: TMDBVideo[];
}

// ─── Endpoints ────────────────────────────────────────────────────

/** Filmes em tendência (semana) */
export const getTrendingMovies = () =>
  tmdbFetch<TMDBPagedResult<TMDBMovie>>('/trending/movie/week');

/** Séries em tendência (semana) */
export const getTrendingSeries = () =>
  tmdbFetch<TMDBPagedResult<TMDBSeries>>('/trending/tv/week');

/** Filmes populares */
export const getPopularMovies = (page = '1') =>
  tmdbFetch<TMDBPagedResult<TMDBMovie>>('/movie/popular', { page });

/** Séries populares */
export const getPopularSeries = (page = '1') =>
  tmdbFetch<TMDBPagedResult<TMDBSeries>>('/tv/popular', { page });

/** Filmes recomendados por gênero(s) */
export const discoverMoviesByGenres = (genreIds: number[], page = '1') =>
  tmdbFetch<TMDBPagedResult<TMDBMovie>>('/discover/movie', {
    with_genres: genreIds.join(','),
    sort_by: 'vote_average.desc',
    'vote_count.gte': '100',
    page,
  });

/** Séries recomendadas por gênero(s) */
export const discoverSeriesByGenres = (genreIds: number[], page = '1') =>
  tmdbFetch<TMDBPagedResult<TMDBSeries>>('/discover/tv', {
    with_genres: genreIds.join(','),
    sort_by: 'vote_average.desc',
    'vote_count.gte': '100',
    page,
  });

/** Detalhe de filme */
export const getMovieDetail = (id: number) =>
  tmdbFetch<TMDBMovieDetail>(`/movie/${id}`, { append_to_response: 'credits' });

/** Detalhe de série */
export const getSeriesDetail = (id: number) =>
  tmdbFetch<TMDBSeriesDetail>(`/tv/${id}`, { append_to_response: 'credits' });

/** Busca multi (filmes + séries) */
export const searchMulti = (query: string, page = '1') =>
  tmdbFetch<TMDBPagedResult<(TMDBMovie | TMDBSeries) & { media_type: string }>>('/search/multi', { query, page });

/** Lista de gêneros de filmes */
export const getMovieGenres = () =>
  tmdbFetch<{ genres: TMDBGenre[] }>('/genre/movie/list');

/** Lista de gêneros de séries */
export const getSeriesGenres = () =>
  tmdbFetch<{ genres: TMDBGenre[] }>('/genre/tv/list');

/** Vídeos de filme (Trailers) */
export const getMovieVideos = (id: number) =>
  tmdbFetch<TMDBVideoResult>(`/movie/${id}/videos`);

/** Vídeos de série (Trailers) */
export const getSeriesVideos = (id: number) =>
  tmdbFetch<TMDBVideoResult>(`/tv/${id}/videos`);
