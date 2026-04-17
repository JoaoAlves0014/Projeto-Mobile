import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import { useApp } from '../../context/AppContext';
import { getPosterUrl } from '../../services/tmdb';
import StarRating from '../../components/StarRating';

type FilterType = 'all' | 'unwatched' | 'watched';

export default function WatchlistScreen() {
  const router = useRouter();
  const { state, dispatch, getRating } = useApp();
  const [filter, setFilter] = useState<FilterType>('all');

  const displayed = state.watchlist.filter((item) => {
    if (filter === 'unwatched') return !item.watched;
    if (filter === 'watched') return item.watched;
    return true;
  });

  function confirmRemove(mediaId: number, mediaType: string) {
    Alert.alert('Remover da lista?', 'Esta ação não pode ser desfeita.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: () => dispatch({ type: 'REMOVE_FROM_WATCHLIST', payload: { mediaId, mediaType } }),
      },
    ]);
  }

  function markAsWatched(mediaId: number, mediaType: string) {
    dispatch({ type: 'MARK_WATCHED', payload: { mediaId, mediaType } });
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.screenTitle}>Minha Lista</Text>

      {/* Filter tabs */}
      <View style={styles.tabs}>
        {(['all', 'unwatched', 'watched'] as FilterType[]).map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.tab, filter === f && styles.tabActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.tabText, filter === f && styles.tabTextActive]}>
              {f === 'all' ? 'Todos' : f === 'unwatched' ? 'Quero ver' : 'Assistidos'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Stats */}
      <View style={styles.stats}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{state.watchlist.length}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{state.watchlist.filter((w) => w.watched).length}</Text>
          <Text style={styles.statLabel}>Assistidos</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{state.watchlist.filter((w) => !w.watched).length}</Text>
          <Text style={styles.statLabel}>Na fila</Text>
        </View>
      </View>

      {displayed.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="bookmark-outline" size={64} color={Colors.textMuted} />
          <Text style={styles.emptyTitle}>Lista vazia</Text>
          <Text style={styles.emptyText}>
            Adicione filmes e séries nos detalhes de cada título
          </Text>
        </View>
      ) : (
        <FlatList
          data={displayed}
          keyExtractor={(item) => `${item.mediaType}-${item.mediaId}`}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const userRating = getRating(item.mediaId, item.mediaType);
            const posterUri = getPosterUrl(item.posterPath, 'w185');

            return (
              <TouchableOpacity
                style={styles.listItem}
                onPress={() =>
                  router.push(
                    `/${item.mediaType === 'movie' ? 'movie' : 'series'}/${item.mediaId}`
                  )
                }
                activeOpacity={0.8}
              >
                {/* Poster */}
                <View style={styles.poster}>
                  {posterUri ? (
                    <Image source={{ uri: posterUri }} style={styles.posterImage} resizeMode="cover" />
                  ) : (
                    <Ionicons name="film-outline" size={28} color={Colors.textMuted} />
                  )}
                  {item.watched && (
                    <View style={styles.watchedBadge}>
                      <Ionicons name="checkmark" size={12} color="#000" />
                    </View>
                  )}
                </View>

                {/* Info */}
                <View style={styles.itemInfo}>
                  <Text style={styles.itemTitle} numberOfLines={2}>
                    {item.title}
                  </Text>
                  <View style={styles.itemMeta}>
                    <View
                      style={[
                        styles.typePill,
                        { backgroundColor: item.mediaType === 'movie' ? Colors.accentDark : '#4A2E6E' },
                      ]}
                    >
                      <Text style={styles.typePillText}>
                        {item.mediaType === 'movie' ? 'Filme' : 'Série'}
                      </Text>
                    </View>
                    {userRating && (
                      <StarRating rating={userRating.rating} size={14} readonly />
                    )}
                  </View>
                  {!item.watched && (
                    <TouchableOpacity
                      style={styles.markBtn}
                      onPress={() => markAsWatched(item.mediaId, item.mediaType)}
                    >
                      <Ionicons name="checkmark-circle-outline" size={14} color={Colors.success} />
                      <Text style={styles.markBtnText}>Marcar como assistido</Text>
                    </TouchableOpacity>
                  )}
                </View>

                {/* Remove */}
                <TouchableOpacity
                  style={styles.removeBtn}
                  onPress={() => confirmRemove(item.mediaId, item.mediaType)}
                >
                  <Ionicons name="trash-outline" size={18} color={Colors.textMuted} />
                </TouchableOpacity>
              </TouchableOpacity>
            );
          }}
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
  screenTitle: {
    color: Colors.textPrimary,
    fontSize: 28,
    fontWeight: '800',
    paddingHorizontal: 20,
    paddingTop: 8,
    marginBottom: 16,
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 8,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tabActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  tabText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#000',
  },
  stats: {
    flexDirection: 'row',
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    marginHorizontal: 20,
    marginBottom: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    color: Colors.accent,
    fontSize: 22,
    fontWeight: '800',
  },
  statLabel: {
    color: Colors.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: Colors.border,
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 100,
    gap: 12,
  },
  listItem: {
    flexDirection: 'row',
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 12,
    gap: 12,
  },
  poster: {
    width: 64,
    height: 96,
    borderRadius: 10,
    backgroundColor: Colors.bgElevated,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  posterImage: {
    width: '100%',
    height: '100%',
  },
  watchedBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemInfo: {
    flex: 1,
    gap: 6,
  },
  itemTitle: {
    color: Colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  itemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  typePill: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  typePillText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  markBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
  },
  markBtnText: {
    color: Colors.success,
    fontSize: 12,
    fontWeight: '600',
  },
  removeBtn: {
    padding: 4,
    alignSelf: 'center',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    color: Colors.textPrimary,
    fontSize: 20,
    fontWeight: '700',
  },
  emptyText: {
    color: Colors.textMuted,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});
