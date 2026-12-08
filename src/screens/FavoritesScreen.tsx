import React from 'react';
import { useResponsive } from '../hooks/useResponsive';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { Meal } from '../types';
import { useFavorites } from '../context/FavoritesContext';
import RecipeCard from '../components/RecipeCard';
import LoadingView from '../components/LoadingView';

export const FavoritesScreen: React.FC = () => {
  const router = useRouter();
  const { colors } = useTheme();
  const { favorites, isLoading, removeFavorite } = useFavorites();
  const { numColumns } = useResponsive();

  const handleRecipePress = (meal: Meal) => {
    router.push({
      pathname: '/detail',
      params: {
        idMeal: meal.idMeal,
        mealSummary: JSON.stringify(meal),
      },
    });
  };

  const handleConfirmDelete = (meal: Meal) => {
    Alert.alert(
      'Hapus Masakan Tersimpan',
      `Apakah Anda yakin ingin menghapus "${meal.strMeal}" dari daftar favorit tersimpan?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => removeFavorite(meal.idMeal),
        },
      ]
    );
  };

  const renderHeader = () => (
    <View style={styles.headerInfo}>
      <View
        style={[
          styles.storageBanner,
          {
            backgroundColor: colors.primaryLight,
            borderColor: colors.primary,
          },
        ]}
      >
        <Ionicons
          name="information-circle-outline"
          size={20}
          color={colors.primary}
          style={{ marginRight: 8 }}
        />
        <Text style={[styles.storageBannerText, { color: colors.primaryDark }]}>
          Resep tersimpan secara lokal di perangkat Anda (AsyncStorage) dan dapat diakses kapan saja tanpa perlu internet atau login.
        </Text>
      </View>

      <View style={styles.listHeaderRow}>
        <Text style={[styles.listTitle, { color: colors.textPrimary }]}>
          Daftar Resep Tersimpan
        </Text>
        <Text style={[styles.itemCount, { color: colors.textSecondary }]}>
          {favorites.length} Resep
        </Text>
      </View>
    </View>
  );

  const renderEmptyComponent = () => {
    if (isLoading) return null;
    return (
      <View style={styles.emptyContainer}>
        <View
          style={[
            styles.emptyIconCircle,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Ionicons name="heart-outline" size={48} color={colors.textMuted} />
        </View>
        <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
          Belum Ada Resep Tersimpan
        </Text>
        <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
          Tekan tombol Simpan pada masakan Indonesia yang Anda sukai agar tersimpan di sini dan mudah diakses saat belanja atau memasak.
        </Text>
        <TouchableOpacity
          style={[styles.exploreButton, { backgroundColor: colors.primary }]}
          onPress={() => router.push('/')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="compass-outline"
            size={18}
            color="#FFFFFF"
            style={{ marginRight: 6 }}
          />
          <Text style={styles.exploreButtonText}>Jelajahi Resep Masakan</Text>
        </TouchableOpacity>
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
        <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>
          Favorit Saya
        </Text>
        <Text style={[styles.screenSub, { color: colors.textSecondary }]}>
          Koleksi resep masakan Nusantara yang Anda simpan
        </Text>
      </View>

      {isLoading ? (
        <LoadingView message="Memuat resep favorit tersimpan..." />
      ) : (
        <FlatList
          key={`fav-grid-${numColumns}`}
          data={favorites}
          numColumns={numColumns}
          keyExtractor={(item) => String(item.idMeal)}
          renderItem={({ item }) => (
            <View style={{ flex: 1 / numColumns }}>
              <RecipeCard
                meal={item}
                onPress={() => handleRecipePress(item)}
                showDelete={true}
                onDelete={() => handleConfirmDelete(item)}
              />
            </View>
          )}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmptyComponent}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

export default FavoritesScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: '800',
  },
  screenSub: {
    fontSize: 12,
    marginTop: 2,
  },
  listContent: {
    paddingBottom: 24,
  },
  headerInfo: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 6,
  },
  storageBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  storageBannerText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  },
  listHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  listTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  itemCount: {
    fontSize: 13,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    marginTop: 40,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 18,
    paddingHorizontal: 20,
  },
  exploreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 24,
    marginTop: 20,
    elevation: 3,
  },
  exploreButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});