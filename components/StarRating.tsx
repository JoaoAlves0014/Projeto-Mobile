import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/Colors';

interface StarRatingProps {
  rating: number;
  onRate?: (rating: number) => void;
  size?: number;
  readonly?: boolean;
  showLabel?: boolean;
}

const LABELS = ['', 'Horrível', 'Ruim', 'Ok', 'Bom', 'Excelente'];

export default function StarRating({
  rating,
  onRate,
  size = 28,
  readonly = false,
  showLabel = false,
}: StarRatingProps) {
  const [hovered, setHovered] = React.useState(0);
  const display = hovered > 0 ? hovered : rating;

  return (
    <View style={styles.wrapper}>
      <View style={styles.stars}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            onPress={() => !readonly && onRate?.(star)}
            onPressIn={() => !readonly && setHovered(star)}
            onPressOut={() => setHovered(0)}
            disabled={readonly}
            activeOpacity={0.7}
            style={{ padding: 3 }}
          >
            <Ionicons
              name={display >= star ? 'star' : display >= star - 0.5 ? 'star-half' : 'star-outline'}
              size={size}
              color={display >= star ? Colors.starFilled : Colors.starEmpty}
            />
          </TouchableOpacity>
        ))}
      </View>
      {showLabel && rating > 0 && (
        <Text style={styles.label}>{LABELS[Math.round(rating)]}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    gap: 6,
  },
  stars: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    color: Colors.accent,
    fontSize: 13,
    fontWeight: '600',
  },
});
