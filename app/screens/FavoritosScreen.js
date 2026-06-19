import React from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import PontoTuristicoCard from '../components/PontoTuristicoCard';
import { useFavorites } from '../context/FavoriteContext';

const FavoritosScreen = () => {
  const { favoriteIds, isLoadingFavorites } =
    useFavorites();

  const filmes = [
    {
      id: '1',
      nome: 'Breaking Bad',
      descricao:
        'Professor de química entra para o tráfico.',
      imagem: 'https://picsum.photos/id/237/300/450',
    },
    {
      id: '2',
      nome: 'Stranger Things',
      descricao:
        'Mistérios sobrenaturais em Hawkins.',
      imagem: 'https://picsum.photos/id/238/300/450',
    },
    {
      id: '3',
      nome: 'The Witcher',
      descricao:
        'Caçador de monstros em um mundo medieval.',
      imagem: 'https://picsum.photos/id/239/300/450',
    },
    {
      id: '4',
      nome: 'The Dark Knight',
      descricao:
        'Batman enfrenta o Coringa.',
      imagem: 'https://picsum.photos/id/240/300/450',
    },
    {
      id: '5',
      nome: 'Game of Thrones',
      descricao:
        'Famílias disputam o Trono de Ferro.',
      imagem: 'https://picsum.photos/id/241/300/450',
    },
    {
      id: '6',
      nome: 'The Mandalorian',
      descricao:
        'Caçador de recompensas no universo Star Wars.',
      imagem: 'https://picsum.photos/id/242/300/450',
    },
  ];

  const favoritos = filmes.filter((filme) =>
    favoriteIds.includes(filme.id)
  );

  if (isLoadingFavorites) {
    return (
      <View style={styles.center}>
        <Text style={{ color: '#FFFFFF' }}>
          Carregando favoritos...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Meus Favoritos
      </Text>

      {favoritos.length === 0 ? (
        <Text style={styles.emptyText}>
          Nenhum filme favoritado.
        </Text>
      ) : (
        <FlatList
          data={favoritos}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <PontoTuristicoCard
              ponto={item}
            />
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    paddingTop: 50,
  },

  title: {
    fontSize: 30,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#E50914',
  },

  emptyText: {
    textAlign: 'center',
    color: '#FFFFFF',
    fontSize: 18,
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#121212',
  },
});

export default FavoritosScreen;