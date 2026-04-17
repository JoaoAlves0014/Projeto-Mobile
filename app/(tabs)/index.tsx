import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import {
  getTrendingMovies,
  getTrendingSeries,
  getPopularMovies,
  discoverMoviesByGenres,
  discoverSeriesByGenres,
  getBackdropUrl,
  getPosterUrl,
  TMDBMovie,
  TMDBSeries,
} from '../../services/tmdb';
import MediaRow from '../../components/MediaRow';
import { useApp } from '../../context/AppContext';

const { width } = Dimensions.get('window');

interface HeroItem {
  id: number;
  type: 'movie' | 'tv';
  title: string;
  backdrop: string | null;
  overview: string;
  voteAverage: number;
}

function toMediaItem(item: TMDBMovie | TMDBSeries, type: 'movie' | 'tv') {
  const title = type === 'movie' ? (item as TMDBMovie).title : (item as TMDBSeries).name;
  const date = type === 'movie' ? (item as TMDBMovie).release_date : (item as TMDBSeries).first_air_date;
  return {
    id: item.id,
    type,
    title,
    posterPath: item.poster_path,
    voteAverage: item.vote_average,
    year: date?.slice(0, 4) ?? '',
  };
}

export default function HomeScreen() {
  const router = useRouter();
  const { state, getRating, getTopGenres } = useApp();

  const [hero, setHero] = useState<HeroItem[]>([]);
  const [heroIndex, setHeroIndex] = useState(0);
  const [trendingMovies, setTrendingMovies] = useState<ReturnType<typeof toMediaItem>[]>([]);
  const [trendingSeries, setTrendingSeries] = useState<ReturnType<typeof toMediaItem>[]>([]);
  const [popularMovies, setPopularMovies] = useState<ReturnType<typeof toMediaItem>[]>([]);
  const [recommended, setRecommended] = useState<ReturnType<typeof toMediaItem>[]>([]);
  const [loading, setLoading] = useState(true);

  const hasRecommendations = getTopGenres().length > 0;

  useEffect(() => {
    if (!state.hydrated) return;
    loadData();
  }, [state.hydrated]);

  async function loadData() {
    try {
      const [tMovies, tSeries, pMovies] = await Promise.all([
        getTrendingMovies(),
        getTrendingSeries(),
        getPopularMovies(),
      ]);

      // Hero = top 5 trending movies
      setHero(
        tMovies.results.slice(0, 5).map((m) => ({
          id: m.id,
          type: 'movie' as const,
          title: m.title,
          backdrop: m.backdrop_path,
          overview: m.overview,
          voteAverage: m.vote_average,
        }))
      );

      setTrendingMovies(tMovies.results.slice(0, 15).map((m) => toMediaItem(m, 'movie')));
      setTrendingSeries(tSeries.results.slice(0, 15).map((s) => toMediaItem(s, 'tv')));
      setPopularMovies(pMovies.results.slice(0, 15).map((m) => toMediaItem(m, 'movie')));

      // Recommendations
      const topGenres = getTopGenres().slice(0, 3);
      if (topGenres.length > 0) {
        const [recMovies, recSeries] = await Promise.all([
          discoverMoviesByGenres(topGenres),
          discoverSeriesByGenres(topGenres),
        ]);
        const combined = [
          ...recMovies.results.map((m) => toMediaItem(m, 'movie')),
          ...recSeries.results.map((s) => toMediaItem(s, 'tv')),
        ].sort((a, b) => (b.voteAverage ?? 0) - (a.voteAverage ?? 0));
        setRecommended(combined.slice(0, 20));
      }
    } catch (e) {
      console.error('Home load error:', e);
    } finally {
      setLoading(false);
    }
  }

  // Auto-rotate hero every 5s
  useEffect(() => {
    if (hero.length === 0) return;
    const timer = setInterval(() => setHeroIndex((i) => (i + 1) % hero.length), 5000);
    return () => clearInterval(timer);
  }, [hero]);

  const currentHero = hero[heroIndex];

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* ── Hero Banner ── */}
        {currentHero && (
          <View style={styles.hero}>
            {getBackdropUrl(currentHero.backdrop) ? (
              <Image
                source={{ uri: getBackdropUrl(currentHero.backdrop)! }}
                style={StyleSheet.absoluteFill}
                resizeMode="cover"
              />
            ) : null}
            <LinearGradient
              colors={['rgba(13,13,13,0.1)', 'rgba(13,13,13,0.7)', Colors.bg]}
              style={StyleSheet.absoluteFill}
              locations={[0, 0.6, 1]}
            />

            <SafeAreaView style={styles.heroContent}>
              <View style={styles.heroTop}>
                <Text style={styles.appName}>🎬 CineLog</Text>
              </View>

              <View style={styles.heroBottom}>
                <Text style={styles.heroTitle}>{currentHero.title}</Text>
                <Text style={styles.heroOverview} numberOfLines={2}>
                  {currentHero.overview}
                </Text>
                <View style={styles.heroMeta}>
                  <View style={styles.heroRating}>
                    <Ionicons name="star" size={14} color={Colors.starFilled} />
                    <Text style={styles.heroRatingText}>{currentHero.voteAverage.toFixed(1)}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.heroBtn}
                    onPress={() => router.push(`/movie/${currentHero.id}`)}
                  >
                    <Ionicons name="play" size={14} color="#000" />
                    <Text style={styles.heroBtnText}>Ver detalhes</Text>
                  </TouchableOpacity>
                </View>

                {/* Dots */}
                <View style={styles.dots}>
                  {hero.map((_, i) => (
                    <View
                      key={i}
                      style={[styles.dot, i === heroIndex && styles.dotActive]}
                    />
                  ))}
                </View>
              </View>
            </SafeAreaView>
          </View>
        )}

        {loading && !currentHero && (
          <View style={styles.loadingFull}>
            <ActivityIndicator color={Colors.accent} size="large" />
          </View>
        )}

        {/* ── Recommended ── */}
        {hasRecommendations && (
          <MediaRow
            title="✨ Recomendado para você"
            subtitle="Baseado nos seus gêneros favoritos"
            items={recommended.map((item) => ({
              ...item,
              userRating: getRating(item.id, item.type)?.rating,
            }))}
            loading={loading}
            accentTitle
          />
        )}

        {/* ── Trending Movies ── */}
        <MediaRow
          title="🔥 Filmes em Alta"
          items={trendingMovies.map((item) => ({
            ...item,
            userRating: getRating(item.id, item.type)?.rating,
          }))}
          loading={loading}
        />

        {/* ── Trending Series ── */}
        <MediaRow
          title="📺 Séries em Alta"
          items={trendingSeries.map((item) => ({
            ...item,
            userRating: getRating(item.id, item.type)?.rating,
          }))}
          loading={loading}
        />

        {/* ── Popular Movies ── */}
        <MediaRow
          title="🎬 Populares Agora"
          items={popularMovies.map((item) => ({
            ...item,
            userRating: getRating(item.id, item.type)?.rating,
          }))}
          loading={loading}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  hero: {
    height: 480,
    width: '100%',
    backgroundColor: Colors.bgCard,
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  heroContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  heroTop: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  appName: {
    color: Colors.accent,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  heroBottom: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 8,
  },
  heroTitle: {
    color: Colors.textPrimary,
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 34,
  },
  heroOverview: {
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  heroMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 4,
  },
  heroRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  heroRatingText: {
    color: Colors.starFilled,
    fontWeight: '700',
    fontSize: 14,
  },
  heroBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.accent,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 22,
  },
  heroBtnText: {
    color: '#000',
    fontWeight: '700',
    fontSize: 13,
  },
  dots: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.textMuted,
  },
  dotActive: {
    backgroundColor: Colors.accent,
    width: 18,
  },
  loadingFull: {
    height: 400,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
