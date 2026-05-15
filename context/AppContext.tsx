import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── Types ────────────────────────────────────────────────────────

export interface UserRating {
  mediaId: number;
  mediaType: 'movie' | 'tv';
  rating: number; // 1–5
  comment?: string;
  ratedAt: string;
  title: string;
  posterPath: string | null;
}

export interface WatchlistItem {
  mediaId: number;
  mediaType: 'movie' | 'tv';
  title: string;
  posterPath: string | null;
  addedAt: string;
  watched: boolean;
  genreIds: number[];
}

export interface UserProfile {
  favoriteGenres: number[]; // chosen by user in Profile screen
  genreWeights: Record<number, number>; // inferred by high ratings
}

export interface User {
  id: string;
  name: string;
  email: string;
}

interface AppState {
  ratings: UserRating[];
  watchlist: WatchlistItem[];
  profile: UserProfile;
  user: User | null;
  hydrated: boolean;
}

type AppAction =
  | { type: 'HYDRATE'; payload: Omit<AppState, 'hydrated'> }
  | { type: 'LOGIN'; payload: User }
  | { type: 'LOGOUT' }
  | { type: 'ADD_RATING'; payload: UserRating }
  | { type: 'REMOVE_RATING'; payload: { mediaId: number; mediaType: string } }
  | { type: 'ADD_TO_WATCHLIST'; payload: WatchlistItem }
  | { type: 'REMOVE_FROM_WATCHLIST'; payload: { mediaId: number; mediaType: string } }
  | { type: 'MARK_WATCHED'; payload: { mediaId: number; mediaType: string } }
  | { type: 'SET_FAVORITE_GENRES'; payload: number[] }
  | { type: 'BOOST_GENRE_WEIGHTS'; payload: { genreIds: number[]; boost: number } };

// ─── Reducer ──────────────────────────────────────────────────────

const initialState: AppState = {
  ratings: [],
  watchlist: [],
  profile: { favoriteGenres: [], genreWeights: {} },
  user: null,
  hydrated: false,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'HYDRATE':
      return { ...action.payload, user: action.payload.user || null, hydrated: true };

    case 'LOGIN':
      return { ...state, user: action.payload };

    case 'LOGOUT':
      return { ...state, user: null };

    case 'ADD_RATING': {
      const existing = state.ratings.findIndex(
        (r) => r.mediaId === action.payload.mediaId && r.mediaType === action.payload.mediaType
      );
      const ratings =
        existing >= 0
          ? state.ratings.map((r, i) => (i === existing ? action.payload : r))
          : [...state.ratings, action.payload];
      return { ...state, ratings };
    }

    case 'REMOVE_RATING':
      return {
        ...state,
        ratings: state.ratings.filter(
          (r) => !(r.mediaId === action.payload.mediaId && r.mediaType === action.payload.mediaType)
        ),
      };

    case 'ADD_TO_WATCHLIST': {
      const exists = state.watchlist.some(
        (w) => w.mediaId === action.payload.mediaId && w.mediaType === action.payload.mediaType
      );
      if (exists) return state;
      return { ...state, watchlist: [...state.watchlist, action.payload] };
    }

    case 'REMOVE_FROM_WATCHLIST':
      return {
        ...state,
        watchlist: state.watchlist.filter(
          (w) => !(w.mediaId === action.payload.mediaId && w.mediaType === action.payload.mediaType)
        ),
      };

    case 'MARK_WATCHED':
      return {
        ...state,
        watchlist: state.watchlist.map((w) =>
          w.mediaId === action.payload.mediaId && w.mediaType === action.payload.mediaType
            ? { ...w, watched: true }
            : w
        ),
      };

    case 'SET_FAVORITE_GENRES':
      return {
        ...state,
        profile: { ...state.profile, favoriteGenres: action.payload },
      };

    case 'BOOST_GENRE_WEIGHTS': {
      const weights = { ...state.profile.genreWeights };
      action.payload.genreIds.forEach((id) => {
        weights[id] = (weights[id] || 0) + action.payload.boost;
      });
      return { ...state, profile: { ...state.profile, genreWeights: weights } };
    }

    default:
      return state;
  }
}

// ─── Context ──────────────────────────────────────────────────────

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  // Helpers
  getRating: (mediaId: number, mediaType: string) => UserRating | undefined;
  isInWatchlist: (mediaId: number, mediaType: string) => boolean;
  isWatched: (mediaId: number, mediaType: string) => boolean;
  getTopGenres: () => number[];
}

const AppContext = createContext<AppContextValue | null>(null);

// ─── Storage keys ────────────────────────────────────────────────
const STORAGE_KEY = '@cinelog_state';

// ─── Provider ─────────────────────────────────────────────────────

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Hydrate from AsyncStorage on mount
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Omit<AppState, 'hydrated'>;
          dispatch({ type: 'HYDRATE', payload: parsed });
        } else {
          dispatch({
            type: 'HYDRATE',
            payload: { ratings: [], watchlist: [], profile: { favoriteGenres: [], genreWeights: {} }, user: null },
          });
        }
      } catch {
        dispatch({
          type: 'HYDRATE',
          payload: { ratings: [], watchlist: [], profile: { favoriteGenres: [], genreWeights: {} }, user: null },
        });
      }
    })();
  }, []);

  // Persist to AsyncStorage whenever state changes (after hydration)
  useEffect(() => {
    if (!state.hydrated) return;
    const { hydrated: _, ...toSave } = state;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(toSave)).catch(() => {});
  }, [state]);

  // ── Helpers ──
  const getRating = (mediaId: number, mediaType: string) =>
    state.ratings.find((r) => r.mediaId === mediaId && r.mediaType === mediaType);

  const isInWatchlist = (mediaId: number, mediaType: string) =>
    state.watchlist.some((w) => w.mediaId === mediaId && w.mediaType === mediaType);

  const isWatched = (mediaId: number, mediaType: string) =>
    state.watchlist.some((w) => w.mediaId === mediaId && w.mediaType === mediaType && w.watched);

  /** Returns genre IDs ranked by combined explicit + weight score */
  const getTopGenres = (): number[] => {
    const { favoriteGenres, genreWeights } = state.profile;
    const allIds = new Set([...favoriteGenres, ...Object.keys(genreWeights).map(Number)]);

    return Array.from(allIds)
      .map((id) => ({
        id,
        score: (favoriteGenres.includes(id) ? 10 : 0) + (genreWeights[id] || 0),
      }))
      .sort((a, b) => b.score - a.score)
      .map((g) => g.id);
  };

  return (
    <AppContext.Provider value={{ state, dispatch, getRating, isInWatchlist, isWatched, getTopGenres }}>
      {children}
    </AppContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
