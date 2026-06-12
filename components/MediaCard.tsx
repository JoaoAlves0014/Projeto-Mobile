import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, useWindowDimensions, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/Colors';
import { getPosterUrl } from '../services/tmdb';

// CARD_WIDTH will be computed per-render based on window size (keeps web/desktop capped)

interface MediaCardProps {
  id: number;
  type: 'movie' | 'tv';
  title: string;
  posterPath: string | null;
  voteAverage?: number;
  year?: string;
  userRating?: number;
  size?: 'sm' | 'md' | 'lg';
}

export default function MediaCard({
  id,
  type,
  title,
  posterPath,
  voteAverage,
  year,
  userRating,
  size = 'md',
}: MediaCardProps) {
  const router = useRouter();
  const imageUri = getPosterUrl(posterPath, 'w342');

  // Responsive sizing: use current window width and cap on larger screens (web/desktop)
  const { width } = useWindowDimensions();
  const isWeb = Platform.OS === 'web';

  // Base card width calculation (matches previous behavior on native)
  const baseCardWidth = (width - 48) / (isWeb ? 3.6 : 2.3);

  // Size variants
  const computedWidth = size === 'sm' ? 110 : size === 'lg' ? baseCardWidth * 1.3 : baseCardWidth;

  // Cap width on web/desktop so posters don't get too large
  const MAX_WEB_CARD = 200; // px - adjust if you want larger/smaller posters on desktop
  const MAX_NATIVE_CARD = 260;
  const cardWidth = Math.min(computedWidth, isWeb ? MAX_WEB_CARD : MAX_NATIVE_CARD);
  const cardHeight = cardWidth * 1.5;

  return (
    <TouchableOpacity
      style={[styles.card, { width: cardWidth }]}
      onPress={() => router.push(`/${type === 'movie' ? 'movie' : 'series'}/${id}`)}
      activeOpacity={0.8}
    >
      <View style={[styles.imageContainer, { height: cardHeight }]}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={styles.noImage}>
            <Ionicons name="film-outline" size={32} color={Colors.textMuted} />
          </View>
        )}

        {/* Type badge */}
        <View style={[styles.typeBadge, { backgroundColor: type === 'movie' ? Colors.accentDark : '#4A2E6E' }]}>
          <Text style={styles.typeBadgeText}>{type === 'movie' ? 'Filme' : 'Série'}</Text>
        </View>

        {/* User rating badge */}
        {userRating !== undefined && (
          <View style={styles.userRatingBadge}>
            <Ionicons name="star" size={10} color={Colors.starFilled} />
            <Text style={styles.userRatingText}>{userRating}</Text>
          </View>
        )}
      </View>

      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        <View style={styles.meta}>
          {voteAverage != null && voteAverage > 0 && (
            <View style={styles.rating}>
              <Ionicons name="star" size={10} color={Colors.starFilled} />
              <Text style={styles.ratingText}>{voteAverage.toFixed(1)}</Text>
            </View>
          )}
          {year && <Text style={styles.year}>{year}</Text>}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    marginRight: 12,
  },
  imageContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: Colors.bgCard,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  noImage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  typeBadgeText: {
    color: Colors.textPrimary,
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  userRatingBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 3,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  userRatingText: {
    color: Colors.starFilled,
    fontSize: 10,
    fontWeight: '700',
  },
  info: {
    marginTop: 8,
    paddingHorizontal: 2,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 8,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingText: {
    color: Colors.starFilled,
    fontSize: 11,
    fontWeight: '600',
  },
  year: {
    color: Colors.textMuted,
    fontSize: 11,
  },
});
