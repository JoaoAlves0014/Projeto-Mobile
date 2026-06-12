import React, { useRef, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity, Platform, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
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
  const scrollRef = useRef<ScrollView | null>(null);
  const [scrollX, setScrollX] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);
  const { width: windowWidth } = useWindowDimensions();
  const isWeb = Platform.OS === 'web';

  const scrollBy = Math.round(windowWidth * 0.6);

  function scrollLeft() {
    const target = Math.max(0, scrollX - scrollBy);
    scrollRef.current?.scrollTo({ x: target, animated: true });
    setScrollX(target);
  }

  function scrollRight() {
    const maxX = Math.max(0, contentWidth - windowWidth + 40); // account for paddings
    const target = Math.min(maxX, scrollX + scrollBy);
    scrollRef.current?.scrollTo({ x: target, animated: true });
    setScrollX(target);
  }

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
        <View style={styles.scrollWrapper}>
          {isWeb && (
            <TouchableOpacity style={[styles.scrollBtn, styles.leftBtn]} onPress={scrollLeft}>
              <Ionicons name="chevron-back" size={20} color="#fff" />
            </TouchableOpacity>
          )}

          <ScrollView
            ref={(r) => { scrollRef.current = r }}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.list}
            onScroll={(e) => setScrollX(e.nativeEvent.contentOffset.x)}
            onContentSizeChange={(w, h) => setContentWidth(w)}
            scrollEventThrottle={16}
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

          {isWeb && (
            <TouchableOpacity style={[styles.scrollBtn, styles.rightBtn]} onPress={scrollRight}>
              <Ionicons name="chevron-forward" size={20} color="#fff" />
            </TouchableOpacity>
          )}
        </View>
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
  scrollWrapper: {
    position: 'relative',
  },
  scrollBtn: {
    position: 'absolute',
    top: '45%',
    width: 40,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.45)',
    zIndex: 10,
  },
  leftBtn: {
    left: 8,
  },
  rightBtn: {
    right: 8,
  },
});
