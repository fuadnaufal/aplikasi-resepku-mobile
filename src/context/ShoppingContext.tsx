import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { IngredientItem } from '../types';

export interface ShoppingItem {
  id: string;
  ingredient: string;
  measure: string;
  mealName?: string;
  checked: boolean;
}

interface ShoppingContextType {
  items: ShoppingItem[];
  uncheckedCount: number;
  addIngredientsFromMeal: (mealName: string, ingredients: IngredientItem[]) => Promise<number>;
  addManualItem: (ingredient: string, measure?: string) => Promise<void>;
  toggleItem: (id: string) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  clearChecked: () => Promise<void>;
  clearAll: () => Promise<void>;
}

const SHOPPING_STORAGE_KEY = '@resepku_shopping_list_v1';

const ShoppingContext = createContext<ShoppingContextType>({
  items: [],
  uncheckedCount: 0,
  addIngredientsFromMeal: async () => 0,
  addManualItem: async () => {},
  toggleItem: async () => {},
  removeItem: async () => {},
  clearChecked: async () => {},
  clearAll: async () => {},
});

export const ShoppingProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<ShoppingItem[]>([]);

  useEffect(() => {
    const loadShoppingList = async () => {
      try {
        const saved = await AsyncStorage.getItem(SHOPPING_STORAGE_KEY);
        if (saved) {
          setItems(JSON.parse(saved));
        }
      } catch (err) {
        console.log('Gagal memuat daftar belanja:', err);
      }
    };
    loadShoppingList();
  }, []);

  const persistItems = async (updated: ShoppingItem[]) => {
    setItems(updated);
    try {
      await AsyncStorage.setItem(SHOPPING_STORAGE_KEY, JSON.stringify(updated));
    } catch (err) {
      console.log('Gagal menyimpan daftar belanja:', err);
    }
  };

  const addIngredientsFromMeal = async (
    mealName: string,
    ingredients: IngredientItem[]
  ): Promise<number> => {
    const newItems: ShoppingItem[] = ingredients.map((item, idx) => ({
      id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      ingredient: item.ingredient,
      measure: item.measure || 'Secukupnya',
      mealName,
      checked: false,
    }));

    const updated = [...newItems, ...items];
    await persistItems(updated);
    return newItems.length;
  };

  const addManualItem = async (ingredient: string, measure: string = '') => {
    const trimmed = ingredient.trim();
    if (!trimmed) return;

    const newItem: ShoppingItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ingredient: trimmed,
      measure: measure.trim() || 'Secukupnya',
      checked: false,
    };

    await persistItems([newItem, ...items]);
  };

  const toggleItem = async (id: string) => {
    const updated = items.map((item) =>
      item.id === id ? { ...item, checked: !item.checked } : item
    );
    await persistItems(updated);
  };

  const removeItem = async (id: string) => {
    const updated = items.filter((item) => item.id !== id);
    await persistItems(updated);
  };

  const clearChecked = async () => {
    const updated = items.filter((item) => !item.checked);
    await persistItems(updated);
  };

  const clearAll = async () => {
    await persistItems([]);
  };

  const uncheckedCount = items.filter((item) => !item.checked).length;

  return (
    <ShoppingContext.Provider
      value={{
        items,
        uncheckedCount,
        addIngredientsFromMeal,
        addManualItem,
        toggleItem,
        removeItem,
        clearChecked,
        clearAll,
      }}
    >
      {children}
    </ShoppingContext.Provider>
  );
};

export const useShopping = () => useContext(ShoppingContext);