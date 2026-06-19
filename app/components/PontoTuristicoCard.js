// components/PontoTuristicoCard.js

import { Ionicons } from '@expo/vector-icons';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useFavorites } from '../context/FavoriteContext';
const PontoTuristicoCard = ({ ponto, onPress }) => {
  const { isFavorite, toggleFavorite } = useFavorites();

  const handleToggleFavorite = () => {
    toggleFavorite(ponto.id);
  };

  const favoriteIconName = isFavorite(ponto.id)
    ? 'heart'
    : 'heart-outline';

  const favoriteIconColor = isFavorite(ponto.id)
    ? 'red'
    : 'gray';

  return (
    <TouchableOpacity
      onPress={onPress}
      style={styles.touchable}
    >
      <View style={styles.card}>
        <Image
          source={{ uri: ponto.imagem }}
          style={styles.imagem}
        />

        <View style={styles.infoContainer}>
          <Text style={styles.titulo}>
            {ponto.nome}
          </Text>

          <Text style={styles.descricao}>
            {ponto.descricao}
          </Text>
        </View>

        <TouchableOpacity
          onPress={handleToggleFavorite}
          style={styles.favoriteButton}
        >
          <Ionicons
            name={favoriteIconName}
            size={24}
            color={favoriteIconColor}
          />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  touchable: {
    width: '100%',
  },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1E1E',
    padding: 15,
    marginVertical: 10,
    marginHorizontal: 20,
    borderRadius: 12,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,

    elevation: 5,
  },

  imagem: {
    width: 100,
    height: 150,
    borderRadius: 10,
    marginRight: 15,
  },

  infoContainer: {
    flex: 1,
    marginRight: 10,
  },

  titulo: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#FFFFFF',
  },

  descricao: {
    fontSize: 14,
    color: '#C0C0C0',
  },

  favoriteButton: {
    padding: 5,
  },
});

export default PontoTuristicoCard;