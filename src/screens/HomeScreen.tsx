import { useRouter } from 'expo-router';

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  SafeAreaView,
  Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { Meal } from '../types';
import {
  searchMeals,
  getMealsByCategory,
  getCategories,
} from '../api/mealApi';
import RecipeCard from '../components/RecipeCard';
import CategoryChips from '../components/CategoryChips';
import LoadingView from '../components/LoadingView';
import ErrorView from '../components/ErrorView';

export const HomeScreen: React.FC = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Ayam'); // Default kategori masakan Indonesia
  const [categories, setCategories] = useState<string[]>([]);
  const [recipes, setRecipes] = useState<Meal[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Muat daftar kategori
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const catList = await getCategories();
        setCategories(catList);
      } catch (err: any) {
        console.log('Gagal memuat kategori:', err.message);
      }
    };
    fetchCats();
  }, []);

  // Muat data resep masakan Indonesia
  const loadRecipes = useCallback(
    async (isPullRefresh: boolean = false) => {
      if (isPullRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setErrorMessage(null);

      try {
        let result: Meal[] = [];
        if (searchQuery.trim().length > 0) {
          result = await searchMeals(searchQuery.trim());
        } else {
          result = await getMealsByCategory(selectedCategory);
        }
        setRecipes(result || []);
      } catch (err: any) {
        setErrorMessage(
          err.message || 'Terjadi kesalahan saat memuat resep masakan Indonesia.'
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [searchQuery, selectedCategory]
  );

  useEffect(() => {
    loadRecipes();
  }, [loadRecipes]);

  const handleSearchSubmit = () => {
    Keyboard.dismiss();
    loadRecipes();
  };

  const handleClearSearch = () => {
    setSearchQuery('');
  };

  const handleSelectCategory = (cat: string) => {
    setSelectedCategory(cat);
    if (searchQuery.length > 0) {
      setSearchQuery('');
    }
  };

  const handleRecipePress = (meal: Meal) => {
    router.push({
      pathname: '/detail',
      params: {
        idMeal: meal.idMeal,
        mealSummary: JSON.stringify(meal),
      },
    });
  };

  const renderHeader = () => (
    <View style={styles.headerComponent}>
      {/* Kolom Pencarian Resep Indonesia */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={COLORS.textMuted} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Cari masakan Indonesia (cth: Rendang, Ayam Betutu)..."
          placeholderTextColor={COLORS.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={handleSearchSubmit}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={handleClearSearch} style={styles.clearButton}>
            <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Scope 4: Filter Kategori Masakan Indonesia */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Kategori Masakan</Text>
      </View>
      <CategoryChips
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
      />

      <View style={[styles.sectionHeader, { marginTop: 8 }]}>
        <Text style={styles.sectionTitle}>
          {searchQuery
            ? `Hasil Pencarian: "${searchQuery}"`
            : `Katalog Resep (${selectedCategory === 'All' ? 'Semua Kategori' : selectedCategory})`}
        </Text>
        <Text style={styles.resultCount}>{recipes.length} Resep Masakan</Text>
      </View>
    </View>
  );

  const renderEmptyComponent = () => {
    if (isLoading) return null;
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="restaurant-outline" size={48} color={COLORS.textMuted} />
        <Text style={styles.emptyTitle}>Resep Masakan Tidak Ditemukan</Text>
        <Text style={styles.emptySubtitle}>
          Silakan coba kata kunci lain atau pilih kategori masakan yang berbeda.
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <View style={styles.brandContainer}>
          <Ionicons name="flame" size={26} color={COLORS.primary} style={{ marginRight: 6 }} />
          <Text style={styles.brandTitle}>
            Resep<Text style={{ color: COLORS.primary }}>KU</Text>
          </Text>
        </View>
        <Text style={styles.brandTagline}>Katalog Resep Kuliner Indonesia</Text>
      </View>

      {isLoading && !isRefreshing ? (
        <LoadingView message="Memuat inspirasi masakan Nusantara..." />
      ) : errorMessage ? (
        <ErrorView
          title="Koneksi Bermasalah"
          message={errorMessage}
          onRetry={() => loadRecipes()}
        />
      ) : (
        <FlatList
          data={recipes}
          keyExtractor={(item) => String(item.idMeal)}
          renderItem={({ item }) => (
            <RecipeCard meal={item} onPress={() => handleRecipePress(item)} />
          )}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmptyComponent}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => loadRecipes(true)}
              colors={[COLORS.primary]}
              tintColor={COLORS.primary}
            />
          }
        />
      )}
    </SafeAreaView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: 0.5,
  },
  brandTagline: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  listContent: {
    paddingBottom: 24,
  },
  headerComponent: {
    paddingTop: 12,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    marginHorizontal: 16,
    paddingHorizontal: 14,
    height: 48,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  clearButton: {
    padding: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    marginTop: 14,
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  resultCount: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    marginTop: 30,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
});
