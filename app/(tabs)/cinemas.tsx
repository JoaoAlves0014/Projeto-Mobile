import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, Linking, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView from '../../components/MapViewWrapper';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';

export default function CinemasScreen() {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function requestLocation() {
    setLoading(true);
    setErrorMsg(null);
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permissão para acessar localização foi negada.');
        setLoading(false);
        return;
      }

      let loc = await Location.getCurrentPositionAsync({});
      setLocation(loc);
    } catch (e) {
      setErrorMsg('Falha ao obter localização.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    requestLocation();
  }, []);

  function openGoogleMaps() {
    const url = Platform.select({
      ios: 'https://www.google.com/maps/search/?api=1&query=cinemas',
      android: 'geo:0,0?q=cinemas',
      default: 'https://www.google.com/maps/search/?api=1&query=cinemas',
    });
    Linking.openURL(url);
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.accent} />
        <Text style={styles.loadingText}>Buscando sua localização...</Text>
      </View>
    );
  }

  if (errorMsg || !location) {
    return (
      <View style={styles.center}>
        <Ionicons name="location-outline" size={64} color={Colors.textMuted} />
        <Text style={styles.errorText}>{errorMsg || 'Localização não disponível'}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={requestLocation}>
          <Text style={styles.retryBtnText}>Tentar Novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        }}
        showsUserLocation={true}
        showsMyLocationButton={true}
        userInterfaceStyle="dark"
      />

      <SafeAreaView style={styles.floatingContainer} pointerEvents="box-none">
        <View style={styles.floatingCard}>
          <View style={styles.cardContent}>
            <View style={styles.cardTextContainer}>
              <Text style={styles.cardTitle}>Encontrar Cinemas</Text>
              <Text style={styles.cardText}>
                Use o Google Maps para ver horários e rotas.
              </Text>
            </View>
            <TouchableOpacity style={styles.externalBtn} onPress={openGoogleMaps}>
              <Ionicons name="map" size={18} color="#000" />
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  floatingContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 100, // Espaço extra para a Tab Bar que é absolute
  },
  floatingCard: {
    marginHorizontal: 20,
    backgroundColor: 'rgba(22, 27, 38, 0.90)', // Glassmorphism Surface
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTextContainer: {
    flex: 1,
    paddingRight: 16,
  },
  cardTitle: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4,
  },
  cardText: {
    color: Colors.textSecondary,
    fontSize: 12,
    lineHeight: 16,
  },
  externalBtn: {
    backgroundColor: Colors.accent,
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    flex: 1,
    backgroundColor: Colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  loadingText: {
    color: Colors.textSecondary,
    marginTop: 12,
    fontSize: 16,
  },
  errorText: {
    color: Colors.error,
    fontSize: 16,
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
  retryBtn: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryBtnText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
