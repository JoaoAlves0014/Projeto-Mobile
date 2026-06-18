import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { useApp } from '../../context/AppContext';
import { getMovieGenres, getSeriesGenres, TMDBGenre } from '../../services/tmdb';
import GenreChip from '../../components/GenreChip';
import StarRating from '../../components/StarRating';

export default function ProfileScreen() {
  const { state, dispatch } = useApp();
  const router = useRouter();
  const [allGenres, setAllGenres] = useState<TMDBGenre[]>([]);
  const [loadingGenres, setLoadingGenres] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [movies, series] = await Promise.all([getMovieGenres(), getSeriesGenres()]);
        const combined = [...movies.genres, ...series.genres];
        const unique = Array.from(new Map(combined.map((g) => [g.id, g])).values()).sort((a, b) =>
          a.name.localeCompare(b.name)
        );
        setAllGenres(unique);
      } catch {
        setAllGenres([]);
      } finally {
        setLoadingGenres(false);
      }
    })();
  }, []);

  function toggleGenre(id: number) {
    const current = state.profile.favoriteGenres;
    const updated = current.includes(id) ? current.filter((g) => g !== id) : [...current, id];
    dispatch({ type: 'SET_FAVORITE_GENRES', payload: updated });
  }

  const recentRatings = [...state.ratings]
    .sort((a, b) => b.ratedAt.localeCompare(a.ratedAt))
    .slice(0, 5);

  const avgRating =
    state.ratings.length > 0
      ? state.ratings.reduce((sum, r) => sum + r.rating, 0) / state.ratings.length
      : 0;

  const movieCount = state.ratings.filter((r) => r.mediaType === 'movie').length;
  const seriesCount = state.ratings.filter((r) => r.mediaType === 'tv').length;

  function clearProfile() {
    Alert.alert('Resetar perfil?', 'Isso vai apagar gêneros favoritos e histórico de avaliações.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Resetar',
        style: 'destructive',
        onPress: () => {
          dispatch({ type: 'SET_FAVORITE_GENRES', payload: [] });
          dispatch({ type: 'BOOST_GENRE_WEIGHTS', payload: { genreIds: [], boost: 0 } });
        },
      },
    ]);
  }

  if (!state.user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.unauthContainer}>
          <Ionicons name="person-circle-outline" size={80} color={Colors.textMuted} />
          <Text style={styles.unauthTitle}>Entre na sua conta</Text>
          <Text style={styles.unauthSub}>Faça login para ver e gerenciar seu perfil.</Text>
          <TouchableOpacity style={styles.authBtn} onPress={() => router.push('/login')}>
            <Text style={styles.authBtnText}>Fazer Login</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={36} color={Colors.accent} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.username}>{state.user.name}</Text>
            <Text style={styles.subtext}>{state.user.email}</Text>
          </View>
          <TouchableOpacity onPress={() => dispatch({ type: 'LOGOUT' })} style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={24} color={Colors.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Stats cards */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{movieCount}</Text>
            <Text style={styles.statLabel}>Filmes avaliados</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{seriesCount}</Text>
            <Text style={styles.statLabel}>Séries avaliadas</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{avgRating > 0 ? avgRating.toFixed(1) : '—'}</Text>
            <Text style={styles.statLabel}>Nota média</Text>
          </View>
        </View>

        {/* Favorite Genres */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Gêneros Favoritos</Text>
            <Text style={styles.sectionHint}>
              {state.profile.favoriteGenres.length} selecionados
            </Text>
          </View>
          <Text style={styles.sectionSub}>
            Suas escolhas alimentam as recomendações na tela inicial.
          </Text>

          {loadingGenres ? (
            <ActivityIndicator color={Colors.accent} style={{ marginTop: 16 }} />
          ) : (
            <View style={styles.chipWrap}>
              {allGenres.map((g) => (
                <GenreChip
                  key={g.id}
                  label={g.name}
                  selected={state.profile.favoriteGenres.includes(g.id)}
                  onPress={() => toggleGenre(g.id)}
                />
              ))}
            </View>
          )}
        </View>

        {/* Inferred weights info */}
        {Object.keys(state.profile.genreWeights).length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Preferências Inferidas</Text>
            <Text style={styles.sectionSub}>
              Gêneros reforçados automaticamente pelas suas avaliações altas (≥ 4 ⭐).
            </Text>
            <View style={styles.chipWrap}>
              {Object.entries(state.profile.genreWeights)
                .sort(([, a], [, b]) => b - a)
                .slice(0, 8)
                .map(([id, score]) => {
                  const genre = allGenres.find((g) => g.id === Number(id));
                  if (!genre) return null;
                  return (
                    <View key={id} style={styles.weightChip}>
                      <Text style={styles.weightChipText}>{genre.name}</Text>
                      <Text style={styles.weightScore}>+{score}</Text>
                    </View>
                  );
                })}
            </View>
          </View>
        )}

        {/* Recent ratings */}
        {recentRatings.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Últimas Avaliações</Text>
            <View style={styles.ratingsList}>
              {recentRatings.map((r) => (
                <View key={`${r.mediaType}-${r.mediaId}`} style={styles.ratingItem}>
                  <View style={styles.ratingInfo}>
                    <Text style={styles.ratingTitle} numberOfLines={1}>
                      {r.title}
                    </Text>
                    <Text style={styles.ratingDate}>
                      {new Date(r.ratedAt).toLocaleDateString('pt-BR')}
                    </Text>
                  </View>
                  <StarRating rating={r.rating} size={16} readonly />
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 20,
    gap: 16,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.bgCard,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.accent,
  },
  username: {
    color: Colors.textPrimary,
    fontSize: 24,
    fontWeight: '800',
  },
  subtext: {
    color: Colors.accent,
    fontSize: 14,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statValue: {
    color: Colors.accent,
    fontSize: 22,
    fontWeight: '800',
  },
  statLabel: {
    color: Colors.textMuted,
    fontSize: 10,
    textAlign: 'center',
    marginTop: 3,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 28,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  sectionHint: {
    color: Colors.accent,
    fontSize: 13,
    fontWeight: '600',
  },
  sectionSub: {
    color: Colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 14,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  weightChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1.5,
    borderColor: Colors.accentDark,
    backgroundColor: 'rgba(245,166,35,0.08)',
    marginRight: 8,
    marginBottom: 8,
  },
  weightChipText: {
    color: Colors.accentLight,
    fontSize: 12,
    fontWeight: '600',
  },
  weightScore: {
    color: Colors.accent,
    fontSize: 11,
    fontWeight: '800',
  },
  ratingsList: {
    gap: 10,
  },
  ratingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.bgCard,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  ratingInfo: {
    flex: 1,
    marginRight: 12,
  },
  ratingTitle: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  ratingDate: {
    color: Colors.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  unauthContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  unauthTitle: {
    color: Colors.textPrimary,
    fontSize: 22,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 8,
  },
  unauthSub: {
    color: Colors.textMuted,
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 32,
  },
  authBtn: {
    backgroundColor: Colors.accent,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
  },
  authBtnText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '800',
  },
  logoutBtn: {
    padding: 8,
  },
});
