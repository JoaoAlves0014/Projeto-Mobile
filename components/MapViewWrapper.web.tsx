import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function MapViewPlaceholder(props: any) {
  return (
    <View style={[styles.container, props.style]}>
      <Text style={styles.text}>Mapa não disponível na web</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#111827',
  },
  text: {
    color: '#9CA3AF',
  },
});
