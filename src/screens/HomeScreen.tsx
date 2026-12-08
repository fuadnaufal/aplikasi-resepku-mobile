import React, { useState, useEffect, useCallback } from 'react';
import { useResponsive } from '../hooks/useResponsive';
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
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
  const { colors } = useTheme();
  const { numColumns } = useResponsive();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Ayam');
  const [categories, setCategories] = useState<string[]>([]);
  const [recipes, setRecipes] = useState<Meal[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
    const delayDebounce = setTimeout(() => {
      loadRecipes();
    }, 350);

    return () => clearTimeout(delayDebounce);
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
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Kategori Masakan
        </Text>
      </View>
      <CategoryChips
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
      />

      <View style={[styles.sectionHeader, { marginTop: 8 }]}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          {searchQuery
            ? `Hasil Pencarian: "${searchQuery}"`
            : `Katalog Resep (${selectedCategory === 'All' ? 'Semua Kategori' : selectedCategory})`}
        </Text>
        <Text style={[styles.resultCount, { color: colors.textSecondary }]}>
          {recipes.length} Resep Masakan
        </Text>
      </View>
    </View>
  );

  const renderEmptyComponent = () => {
    if (isLoading) return null;
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="restaurant-outline" size={48} color={colors.textMuted} />
        <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
          Resep Masakan Tidak Ditemukan
        </Text>
        <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
          Silakan coba kata kunci lain atau pilih kategori masakan yang berbeda.
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.topBar,
          { backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        <View style={styles.brandContainer}>
          <Ionicons
            name="flame"
            size={26}
            color={colors.primary}
            style={{ marginRight: 6 }}
          />
          <Text style={[styles.brandTitle, { color: colors.textPrimary }]}>
            Resep<Text style={{ color: colors.primary }}>KU</Text>
          </Text>
        </View>

        <Text style={[styles.brandTagline, { color: colors.textSecondary }]}>
          Katalog Resep Kuliner Indonesia
        </Text>
      </View>

      {/* Kolom Pencarian Tetap (Tidak Ikut Hilang Saat Loading) */}
      <View
        style={[
          styles.searchContainer,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            marginTop: 12,
            marginBottom: 4,
          },
        ]}
      >
        <Ionicons
          name="search"
          size={20}
          color={colors.textMuted}
          style={styles.searchIcon}
        />
        <TextInput
          style={[styles.searchInput, { color: colors.textPrimary }]}
          placeholder="Cari masakan Indonesia (cth: Rendang, Ayam Betutu)..."
          placeholderTextColor={colors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={handleSearchSubmit}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={handleClearSearch} style={styles.clearButton}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        )}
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
          key={`home-grid-${numColumns}`}
          data={recipes}
          numColumns={numColumns}
          keyExtractor={(item) => String(item.idMeal)}
          renderItem={({ item }) => (
            <View style={{ flex: 1 / numColumns }}>
              <RecipeCard meal={item} onPress={() => handleRecipePress(item)} />
            </View>
          )}
          ListHeaderComponent={renderHeader()}
          ListEmptyComponent={renderEmptyComponent}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => loadRecipes(true)}
              colors={[colors.primary]}
              tintColor={colors.primary}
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
  },
  topBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  brandTagline: {
    fontSize: 12,
    marginTop: 2,
  },
  listContent: {
    paddingBottom: 24,
  },
  headerComponent: {
    paddingTop: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    marginHorizontal: 16,
    paddingHorizontal: 14,
    height: 48,
    borderWidth: 1,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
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
  },
  resultCount: {
    fontSize: 13,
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
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
});