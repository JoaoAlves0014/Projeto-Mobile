import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

const FavoriteContext = createContext();

const FAVORITES_KEY = '@MovieApp:favorites';

export const FavoritesProvider = ({ children }) => {
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [isLoadingFavorites, setIsLoadingFavorites] =
    useState(true);

  const loadFavorites = useCallback(async () => {
    try {
      const storedFavorites =
        await AsyncStorage.getItem(
          FAVORITES_KEY
        );

      if (storedFavorites !== null) {
        setFavoriteIds(
          JSON.parse(storedFavorites)
        );
      }
    } catch (error) {
      console.error(
        'Erro ao carregar favoritos:',
        error
      );
    } finally {
      setIsLoadingFavorites(false);
    }
  }, []);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  useEffect(() => {
    if (!isLoadingFavorites) {
      AsyncStorage.setItem(
        FAVORITES_KEY,
        JSON.stringify(favoriteIds)
      );
    }
  }, [favoriteIds, isLoadingFavorites]);

  const toggleFavorite = (id) => {
    setFavoriteIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter(
          (item) => item !== id
        );
      }

      return [...prev, id];
    });
  };

  const isFavorite = (id) => {
    return favoriteIds.includes(id);
  };

  return (
    <FavoriteContext.Provider
      value={{
        favoriteIds,
        isLoadingFavorites,
        toggleFavorite,
        isFavorite,
      }}
    >
      {children}
    </FavoriteContext.Provider>
  );
};

export const useFavorites = () =>
  useContext(FavoriteContext);