import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  TextInput,
  Alert,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import {
  getMovieDetail,
  getBackdropUrl,
  getPosterUrl,
  TMDBMovieDetail,
  getMovieVideos,
} from '../../services/tmdb';
import { ratingsApi } from '../../services/api';
import StarRating from '../../components/StarRating';
import { useApp } from '../../context/AppContext';

const { width, height } = Dimensions.get('window');

export default function MovieDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { getRating, isInWatchlist, isWatched, dispatch, state } = useApp();

  const [movie, setMovie] = useState<TMDBMovieDetail | null>(null);
  const [trailerKey, setTrailerKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [ratingValue, setRatingValue] = useState(0);
  const [comment, setComment] = useState('');
  const [showRatingPanel, setShowRatingPanel] = useState(false);

  const movieId = Number(id);
  const userRating = getRating(movieId, 'movie');
  const inWatchlist = isInWatchlist(movieId, 'movie');
  const watched = isWatched(movieId, 'movie');

  useEffect(() => {
    (async () => {
      try {
        const data = await getMovieDetail(movieId);
        setMovie(data);
        const videos = await getMovieVideos(movieId);
        const trailer = videos.results.find((v) => v.type === 'Trailer' && v.site === 'YouTube');
        if (trailer) setTrailerKey(trailer.key);
      } catch {
        Alert.alert('Erro', 'Não foi possível carregar as informações do filme.');
      } finally {
        setLoading(false);
      }
    })();
  }, [movieId]);

  useEffect(() => {
    if (userRating) {
      setRatingValue(userRating.rating);
      setComment(userRating.comment ?? '');
    }
  }, [userRating]);

  function handleAddWatchlist() {
    if (!movie) return;
    if (inWatchlist) {
      dispatch({ type: 'REMOVE_FROM_WATCHLIST', payload: { mediaId: movieId, mediaType: 'movie' } });
    } else {
      dispatch({
        type: 'ADD_TO_WATCHLIST',
        payload: {
          mediaId: movieId,
          mediaType: 'movie',
          title: movie.title,
          posterPath: movie.poster_path,
          addedAt: new Date().toISOString(),
          watched: false,
          genreIds: movie.genres.map((g) => g.id),
        },
      });
    }
  }

  async function handleSaveRating() {
    if (!movie || ratingValue === 0) return;

    try {
      // Requisito: POST para criar, PUT para editar
      if (userRating) {
        await ratingsApi.updateRating(movieId, 'movie', ratingValue, comment.trim());
      } else {
        await ratingsApi.createRating(movieId, 'movie', ratingValue, comment.trim());
      }

      dispatch({
        type: 'ADD_RATING',
        payload: {
          mediaId: movieId,
          mediaType: 'movie',
          rating: ratingValue,
          comment: comment.trim() || undefined,
          ratedAt: new Date().toISOString(),
          title: movie.title,
          posterPath: movie.poster_path,
        },
      });

      // Boost genre weights if high rating
      if (ratingValue >= 4) {
        dispatch({
          type: 'BOOST_GENRE_WEIGHTS',
          payload: { genreIds: movie.genres.map((g) => g.id), boost: ratingValue - 3 },
        });
      }

      // Mark as watched in watchlist if present
      if (inWatchlist && !watched) {
        dispatch({ type: 'MARK_WATCHED', payload: { mediaId: movieId, mediaType: 'movie' } });
      }

      setShowRatingPanel(false);
    } catch (e) {
      Alert.alert('Erro', 'Ocorreu um erro ao salvar a avaliação.');
    }
  }

  async function handleDeleteRating() {
    try {
      // Requisito: DELETE para remover
      await ratingsApi.deleteRating(movieId, 'movie');
      dispatch({ type: 'REMOVE_RATING', payload: { mediaId: movieId, mediaType: 'movie' } });
      setShowRatingPanel(false);
      setRatingValue(0);
      setComment('');
    } catch (e) {
      Alert.alert('Erro', 'Ocorreu um erro ao excluir a avaliação.');
    }
  }

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator color={Colors.accent} size="large" />
      </View>
    );
  }

  if (!movie) return null;

  const backdropUri = getBackdropUrl(movie.backdrop_path, 'w1280');
  const posterUri = getPosterUrl(movie.poster_path, 'w342');
  const director = movie.credits?.crew.find((c) => c.job === 'Director');
  const cast = movie.credits?.cast.slice(0, 8) ?? [];

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Backdrop */}
        <View style={styles.backdrop}>
          {backdropUri && (
            <Image source={{ uri: backdropUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          )}
          <LinearGradient
            colors={['rgba(13,13,13,0.3)', 'rgba(13,13,13,0.8)', Colors.bg]}
            style={StyleSheet.absoluteFill}
            locations={[0, 0.5, 1]}
          />
          {/* Back button */}
          <SafeAreaView>
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
              <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
            </TouchableOpacity>
          </SafeAreaView>
        </View>

        {/* Main info */}
        <View style={styles.main}>
          {/* Poster + title row */}
          <View style={styles.titleRow}>
            <View style={styles.posterWrap}>
              {posterUri ? (
                <Image source={{ uri: posterUri }} style={styles.poster} resizeMode="cover" />
              ) : (
                <View style={[styles.poster, { alignItems: 'center', justifyContent: 'center' }]}>
                  <Ionicons name="film-outline" size={32} color={Colors.textMuted} />
                </View>
              )}
            </View>
            <View style={styles.titleBlock}>
              <Text style={styles.title}>{movie.title}</Text>
              {movie.tagline ? (
                <Text style={styles.tagline} numberOfLines={2}>{movie.tagline}</Text>
              ) : null}

              {/* TMDB rating */}
              <View style={styles.tmdbRating}>
                <Ionicons name="star" size={14} color={Colors.starFilled} />
                <Text style={styles.tmdbRatingText}>{movie.vote_average.toFixed(1)}</Text>
                <Text style={styles.tmdbVotes}>({movie.vote_count.toLocaleString()})</Text>
              </View>

              {/* Runtime, year */}
              <View style={styles.metaRow}>
                {movie.release_date && (
                  <Text style={styles.metaPill}>{movie.release_date.slice(0, 4)}</Text>
                )}
                {movie.runtime > 0 && (
                  <Text style={styles.metaPill}>{Math.floor(movie.runtime / 60)}h {movie.runtime % 60}m</Text>
                )}
              </View>
            </View>
          </View>

          {/* Genres */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.genreScroll}>
            {movie.genres.map((g) => (
              <View key={g.id} style={styles.genrePill}>
                <Text style={styles.genrePillText}>{g.name}</Text>
              </View>
            ))}
          </ScrollView>

          {/* Action buttons */}
          <View style={styles.actions}>
            {trailerKey && (
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: '#c4302b', borderColor: '#c4302b' }]}
                onPress={() => Linking.openURL(`https://www.youtube.com/watch?v=${trailerKey}`)}
              >
                <Ionicons name="logo-youtube" size={18} color="#fff" />
                <Text style={[styles.actionBtnText, { color: '#fff' }]}>Trailer</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.actionBtn, inWatchlist && styles.actionBtnActive]}
              onPress={handleAddWatchlist}
            >
              <Ionicons
                name={inWatchlist ? 'bookmark' : 'bookmark-outline'}
                size={18}
                color={inWatchlist ? '#000' : Colors.textPrimary}
              />
              <Text style={[styles.actionBtnText, inWatchlist && { color: '#000' }]}>
                {inWatchlist ? 'Na sua lista' : 'Adicionar'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionBtn, styles.actionBtnRate]}
              onPress={() => {
                if (!state.user) {
                  router.push('/login');
                  return;
                }
                setShowRatingPanel((v) => !v);
              }}
            >
              <Ionicons
                name={userRating ? 'star' : 'star-outline'}
                size={18}
                color={userRating ? '#000' : Colors.textPrimary}
              />
              <Text style={[styles.actionBtnText, userRating && { color: '#000' }]}>
                {userRating ? `Sua nota: ${userRating.rating}/5` : 'Avaliar'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Rating panel */}
          {showRatingPanel && (
            <View style={styles.ratingPanel}>
              <Text style={styles.ratingPanelTitle}>Como você avalia?</Text>
              <StarRating
                rating={ratingValue}
                onRate={setRatingValue}
                size={36}
                showLabel
              />
              <TextInput
                style={styles.commentInput}
                placeholder="Deixe um comentário (opcional)..."
                placeholderTextColor={Colors.textMuted}
                value={comment}
                onChangeText={setComment}
                multiline
                maxLength={300}
              />
              <View style={styles.ratingActions}>
                {userRating && (
                  <TouchableOpacity
                    style={styles.deleteRatingBtn}
                    onPress={handleDeleteRating}
                  >
                    <Ionicons name="trash" size={20} color={Colors.error} />
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={[styles.saveRatingBtn, ratingValue === 0 && { opacity: 0.4 }, userRating ? { flex: 1 } : { width: '100%' }]}
                  onPress={handleSaveRating}
                  disabled={ratingValue === 0}
                >
                  <Text style={styles.saveRatingText}>Salvar avaliação</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Overview */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Sinopse</Text>
            <Text style={styles.overview}>
              {movie.overview || 'Sinopse não disponível em português.'}
            </Text>
          </View>

          {/* Director */}
          {director && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Direção</Text>
              <Text style={styles.directorName}>{director.name}</Text>
            </View>
          )}

          {/* Cast */}
          {cast.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Elenco</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {cast.map((actor) => {
                  const photoUri = getPosterUrl(actor.profile_path, 'w185');
                  return (
                    <View key={actor.id} style={styles.castCard}>
                      <View style={styles.castPhoto}>
                        {photoUri ? (
                          <Image source={{ uri: photoUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                        ) : (
                          <Ionicons name="person" size={20} color={Colors.textMuted} />
                        )}
                      </View>
                      <Text style={styles.castName} numberOfLines={2}>{actor.name}</Text>
                      <Text style={styles.castChar} numberOfLines={1}>{actor.character}</Text>
                    </View>
                  );
                })}
              </ScrollView>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  loader: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.bg },
  backdrop: { height: height * 0.38, width, justifyContent: 'flex-start' },
  backBtn: {
    marginLeft: 16,
    marginTop: 8,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  main: { paddingHorizontal: 20, marginTop: -40 },
  titleRow: { flexDirection: 'row', gap: 16, marginBottom: 16 },
  posterWrap: {
    width: 110,
    height: 165,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: Colors.bgCard,
    flexShrink: 0,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  poster: { width: '100%', height: '100%' },
  titleBlock: { flex: 1, justifyContent: 'flex-end', gap: 6 },
  title: { color: Colors.textPrimary, fontSize: 22, fontWeight: '800', lineHeight: 28 },
  tagline: { color: Colors.textMuted, fontSize: 13, fontStyle: 'italic' },
  tmdbRating: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  tmdbRatingText: { color: Colors.starFilled, fontWeight: '700', fontSize: 15 },
  tmdbVotes: { color: Colors.textMuted, fontSize: 12 },
  metaRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  metaPill: {
    backgroundColor: Colors.bgCard,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    color: Colors.textSecondary,
    fontSize: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  genreScroll: { marginBottom: 16 },
  genrePill: {
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: 'rgba(245,166,35,0.12)',
    borderWidth: 1,
    borderColor: Colors.accentDark,
    marginRight: 8,
  },
  genrePillText: { color: Colors.accentLight, fontSize: 12, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.bgCard,
  },
  actionBtnActive: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  actionBtnRate: { backgroundColor: Colors.bgCard },
  actionBtnText: { color: Colors.textPrimary, fontSize: 13, fontWeight: '700' },
  ratingPanel: {
    backgroundColor: Colors.bgCard,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    gap: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  ratingPanelTitle: { color: Colors.textPrimary, fontSize: 16, fontWeight: '700', textAlign: 'center' },
  commentInput: {
    backgroundColor: Colors.bgElevated,
    borderRadius: 12,
    padding: 12,
    color: Colors.textPrimary,
    fontSize: 14,
    minHeight: 70,
    borderWidth: 1,
    borderColor: Colors.border,
    textAlignVertical: 'top',
  },
  ratingActions: {
    flexDirection: 'row',
    gap: 12,
  },
  deleteRatingBtn: {
    backgroundColor: 'rgba(231, 76, 60, 0.1)',
    borderWidth: 1,
    borderColor: Colors.error,
    borderRadius: 12,
    width: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveRatingBtn: {
    backgroundColor: Colors.accent,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  saveRatingText: { color: '#000', fontWeight: '800', fontSize: 15 },
  section: { marginBottom: 24 },
  sectionTitle: { color: Colors.textPrimary, fontSize: 18, fontWeight: '700', marginBottom: 10 },
  overview: { color: Colors.textSecondary, fontSize: 14, lineHeight: 22 },
  directorName: { color: Colors.accent, fontSize: 15, fontWeight: '600' },
  castCard: { width: 80, marginRight: 12, alignItems: 'center' },
  castPhoto: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.bgCard,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  castName: { color: Colors.textPrimary, fontSize: 11, fontWeight: '600', textAlign: 'center' },
  castChar: { color: Colors.textMuted, fontSize: 10, textAlign: 'center' },
});
