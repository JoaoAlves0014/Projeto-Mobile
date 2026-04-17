import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import { searchMulti, TMDBMovie, TMDBSeries } from '../../services/tmdb';
import MediaCard from '../../components/MediaCard';
import { useApp } from '../../context/AppContext';

type MediaResult = (TMDBMovie | TMDBSeries) & { media_type: string };

function toMediaItem(item: MediaResult) {
  const isMovie = item.media_type === 'movie';
  const title = isMovie ? (item as TMDBMovie).title : (item as TMDBSeries).name;
  const date = isMovie ? (item as TMDBMovie).release_date : (item as TMDBSeries).first_air_date;
  return {
    id: item.id,
    type: (isMovie ? 'movie' : 'tv') as 'movie' | 'tv',
    title,
    posterPath: item.poster_path,
    voteAverage: item.vote_average,
    year: date?.slice(0, 4) ?? '',
  };
}

export default function SearchScreen() {
  const { getRating } = useApp();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ReturnType<typeof toMediaItem>[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<'all' | 'movie' | 'tv'>('all');
  const [debounceTimer, setDebounceTimer] = useState<ReturnType<typeof setTimeout> | null>(null);

  const search = useCallback(
    (text: string) => {
      if (debounceTimer) clearTimeout(debounceTimer);
      setQuery(text);

      if (text.trim().length < 2) {
        setResults([]);
        return;
      }

      const timer = setTimeout(async () => {
        setLoading(true);
        try {
          const res = await searchMulti(text.trim());
          const filtered = res.results
            .filter((r) => r.media_type === 'movie' || r.media_type === 'tv')
            .map(toMediaItem);
          setResults(filtered);
        } catch {
          setResults([]);
        } finally {
          setLoading(false);
        }
      }, 500);

      setDebounceTimer(timer);
    },
    [debounceTimer]
  );

  const displayed =
    filter === 'all' ? results : results.filter((r) => r.type === filter);

  return (
    <SafeAreaView style={styles.container}>
      {/* Search bar */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={20} color={Colors.textMuted} style={styles.searchIcon} />
        <TextInput
          style={styles.input}
          placeholder="Buscar filmes e séries..."
          placeholderTextColor={Colors.textMuted}
          value={query}
          onChangeText={search}
          returnKeyType="search"
          autoCapitalize="none"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => { setQuery(''); setResults([]); }}>
            <Ionicons name="close-circle" size={20} color={Colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Filter chips */}
      <View style={styles.filters}>
        {(['all', 'movie', 'tv'] as const).map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterChip, filter === f && styles.filterChipActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f === 'all' ? 'Todos' : f === 'movie' ? 'Filmes' : 'Séries'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Results */}
      {loading ? (
        <ActivityIndicator color={Colors.accent} style={{ marginTop: 40 }} />
      ) : displayed.length === 0 && query.length >= 2 ? (
        <View style={styles.empty}>
          <Ionicons name="search-outline" size={48} color={Colors.textMuted} />
          <Text style={styles.emptyText}>Nenhum resultado para "{query}"</Text>
        </View>
      ) : displayed.length === 0 ? (
        <View style={styles.placeholder}>
          <Ionicons name="film-outline" size={64} color={Colors.textMuted} />
          <Text style={styles.placeholderTitle}>Descubra filmes e séries</Text>
          <Text style={styles.placeholderSub}>Digite o nome para buscar</Text>
        </View>
      ) : (
        <FlatList
          data={displayed}
          keyExtractor={(item) => `${item.type}-${item.id}`}
          numColumns={3}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.row}
          renderItem={({ item }) => (
            <MediaCard
              id={item.id}
              type={item.type}
              title={item.title}
              posterPath={item.posterPath}
              voteAverage={item.voteAverage}
              year={item.year}
              userRating={getRating(item.id, item.type)?.rating}
              size="sm"
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: 16,
  },
  filters: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 12,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  filterText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#000',
  },
  grid: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  row: {
    justifyContent: 'flex-start',
    gap: 10,
    marginBottom: 16,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  emptyText: {
    color: Colors.textMuted,
    fontSize: 15,
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  placeholderTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  placeholderSub: {
    color: Colors.textMuted,
    fontSize: 14,
  },
});
