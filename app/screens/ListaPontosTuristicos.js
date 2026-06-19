import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import PontoTuristicoCard from '../components/PontoTuristicoCard';

const ListaPontosTuristicos = () => {
  const navigation = useNavigation();

  const [pontosTuristicos, setPontosTuristicos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    try {
      const filmes = [
        {
          id: '1',
          nome: 'Breaking Bad',
          descricao: 'Professor de química entra para o tráfico.',
          imagem: 'https://picsum.photos/id/237/300/450',
          latitude: -25.4284,
          longitude: -49.2733,
          detalhesCompletos:
            'Walter White e Jesse Pinkman entram no mundo do crime.',
        },

        {
          id: '2',
          nome: 'Stranger Things',
          descricao: 'Mistérios sobrenaturais em Hawkins.',
          imagem: 'https://picsum.photos/id/238/300/450',
          latitude: -25.4384,
          longitude: -49.2833,
          detalhesCompletos:
            'Grupo de amigos enfrenta criaturas de outra dimensão.',
        },

        {
          id: '3',
          nome: 'The Witcher',
          descricao: 'Caçador de monstros em um mundo medieval.',
          imagem: 'https://picsum.photos/id/239/300/450',
          latitude: -25.4484,
          longitude: -49.2933,
          detalhesCompletos:
            'Geralt de Rivia luta contra monstros e o destino.',
        },

        {
          id: '4',
          nome: 'The Dark Knight',
          descricao: 'Batman enfrenta o Coringa.',
          imagem: 'https://picsum.photos/id/240/300/450',
          latitude: -25.4584,
          longitude: -49.3033,
          detalhesCompletos:
            'Um dos filmes mais populares do Batman.',
        },

        {
          id: '5',
          nome: 'Game of Thrones',
          descricao: 'Famílias disputam o Trono de Ferro.',
          imagem: 'https://picsum.photos/id/241/300/450',
          latitude: -25.4684,
          longitude: -49.3133,
          detalhesCompletos:
            'Série épica de fantasia medieval.',
        },

        {
          id: '6',
          nome: 'The Mandalorian',
          descricao: 'Caçador de recompensas no universo Star Wars.',
          imagem: 'https://picsum.photos/id/242/300/450',
          latitude: -25.4784,
          longitude: -49.3233,
          detalhesCompletos:
            'Aventura espacial acompanhando Din Djarin e Grogu.',
        },
      ];

      setPontosTuristicos(filmes);
    } catch (err) {
      console.error('Erro ao carregar filmes:', err);
      setError('Não foi possível carregar os filmes e séries.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handlePontoPress = (ponto) => {
    navigation.navigate('DetalhesPonto', {
      pontoDetalhes: ponto,
    });
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color="#E50914"
        />

        <Text style={styles.loadingText}>
          Carregando filmes e séries...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>
          {error}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.mainTitle}>
        Filmes e Séries
      </Text>

      <FlatList
        data={pontosTuristicos}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PontoTuristicoCard
            ponto={item}
            onPress={() => handlePontoPress(item)}
          />
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    paddingTop: 50,
  },

  mainTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#E50914',
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#121212',
  },

  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#FFFFFF',
  },

  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#121212',
  },

  errorText: {
    fontSize: 16,
    color: '#E50914',
    textAlign: 'center',
    marginHorizontal: 20,
  },
});

export default ListaPontosTuristicos;