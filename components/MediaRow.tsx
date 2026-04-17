import React from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { Colors } from '../constants/Colors';
import MediaCard from './MediaCard';

interface MediaItem {
  id: number;
  type: 'movie' | 'tv';
  title: string;
  posterPath: string | null;
  voteAverage?: number;
  year?: string;
  userRating?: number;
}

interface MediaRowProps {
  title: string;
  subtitle?: string;
  items: MediaItem[];
  loading?: boolean;
  cardSize?: 'sm' | 'md' | 'lg';
  accentTitle?: boolean;
}

export default function MediaRow({
  title,
  subtitle,
  items,
  loading = false,
  cardSize = 'md',
  accentTitle = false,
}: MediaRowProps) {
  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, accentTitle && styles.titleAccent]}>{title}</Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
      </View>

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={Colors.accent} size="small" />
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.list}
        >
          {items.map((item) => (
            <MediaCard
              key={`${item.type}-${item.id}`}
              id={item.id}
              type={item.type}
              title={item.title}
              posterPath={item.posterPath}
              voteAverage={item.voteAverage}
              year={item.year}
              userRating={item.userRating}
              size={cardSize}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 28,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 14,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  titleAccent: {
    color: Colors.accent,
  },
  subtitle: {
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  loading: {
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    paddingHorizontal: 20,
  },
});
