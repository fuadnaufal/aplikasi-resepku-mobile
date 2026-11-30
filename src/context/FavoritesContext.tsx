import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Meal, FavoritesContextType } from '../types';

const STORAGE_KEY = '@resepku_indonesia_favorites_v1';

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

interface FavoritesProviderProps {
  children: ReactNode;
}

export const FavoritesProvider: React.FC<FavoritesProviderProps> = ({ children }) => {
  const [favorites, setFavorites] = useState<Meal[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load favorit dari AsyncStorage saat aplikasi pertama kali berjalan
  useEffect(() => {
    loadFavoritesFromStorage();
  }, []);

  const loadFavoritesFromStorage = async (): Promise<void> => {
    try {
      setIsLoading(true);
      const storedData = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedData) {
        setFavorites(JSON.parse(storedData));
      }
    } catch (error) {
      console.error('Gagal membaca data favorit dari AsyncStorage:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveFavoritesToStorage = async (newList: Meal[]): Promise<void> => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newList));
    } catch (error) {
      console.error('Gagal menyimpan data favorit ke AsyncStorage:', error);
    }
  };

  const isFavorite = (idMeal: string): boolean => {
    return favorites.some((item) => String(item.idMeal) === String(idMeal));
  };

  const addFavorite = async (meal: Meal): Promise<void> => {
    if (!meal || !meal.idMeal) return;
    if (isFavorite(meal.idMeal)) return;

    const favoriteItem: Meal = {
      ...meal,
      savedAt: new Date().toISOString(),
    };

    const updated = [favoriteItem, ...favorites];
    setFavorites(updated);
    await saveFavoritesToStorage(updated);
  };

  const removeFavorite = async (idMeal: string): Promise<void> => {
    const updated = favorites.filter((item) => String(item.idMeal) !== String(idMeal));
    setFavorites(updated);
    await saveFavoritesToStorage(updated);
  };

  const toggleFavorite = async (meal: Meal): Promise<boolean> => {
    if (isFavorite(meal.idMeal)) {
      await removeFavorite(meal.idMeal);
      return false;
    } else {
      await addFavorite(meal);
      return true;
    }
  };

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        isLoading,
        isFavorite,
        addFavorite,
        removeFavorite,
        toggleFavorite,
        refreshFavorites: loadFavoritesFromStorage,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = (): FavoritesContextType => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};
