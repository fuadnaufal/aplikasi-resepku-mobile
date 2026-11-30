import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { Meal } from '../types';
import { useFavorites } from '../context/FavoritesContext';
import RecipeCard from '../components/RecipeCard';
import LoadingView from '../components/LoadingView';

export const FavoritesScreen: React.FC = () => {
  const router = useRouter();
  const { favorites, isLoading, removeFavorite } = useFavorites();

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
      {/* Banner Edukasi Penyimpanan Lokal (Mitigasi Risiko 3) */}
      <View style={styles.storageBanner}>
        <Ionicons name="information-circle-outline" size={20} color={COLORS.primary} style={{ marginRight: 8 }} />
        <Text style={styles.storageBannerText}>
          Resep tersimpan secara lokal di perangkat Anda (AsyncStorage) dan dapat diakses kapan saja tanpa perlu internet atau login.
        </Text>
      </View>

      <View style={styles.listHeaderRow}>
        <Text style={styles.listTitle}>Daftar Resep Tersimpan</Text>
        <Text style={styles.itemCount}>{favorites.length} Resep</Text>
      </View>
    </View>
  );

  const renderEmptyComponent = () => {
    if (isLoading) return null;
    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIconCircle}>
          <Ionicons name="heart-outline" size={48} color={COLORS.textMuted} />
        </View>
        <Text style={styles.emptyTitle}>Belum Ada Resep Tersimpan</Text>
        <Text style={styles.emptySubtitle}>
          Tekan tombol Simpan pada masakan Indonesia yang Anda sukai agar tersimpan di sini dan mudah diakses saat belanja atau memasak.
        </Text>
        <TouchableOpacity
          style={styles.exploreButton}
          onPress={() => router.push('/')}
          activeOpacity={0.8}
        >
          <Ionicons name="compass-outline" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
          <Text style={styles.exploreButtonText}>Jelajahi Resep Masakan</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <Text style={styles.screenTitle}>Favorit Saya</Text>
        <Text style={styles.screenSub}>Koleksi resep masakan Nusantara yang Anda simpan</Text>
      </View>

      {isLoading ? (
        <LoadingView message="Memuat resep favorit tersimpan..." />
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(item) => String(item.idMeal)}
          renderItem={({ item }) => (
            <RecipeCard
              meal={item}
              onPress={() => handleRecipePress(item)}
              showDelete={true}
              onDelete={() => handleConfirmDelete(item)}
            />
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
    backgroundColor: COLORS.background,
  },
  topBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  screenSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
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
    backgroundColor: COLORS.primaryLight,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FED7AA',
    marginBottom: 14,
  },
  storageBannerText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.primaryDark,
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
    color: COLORS.textPrimary,
  },
  itemCount: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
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
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  emptySubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 18,
    paddingHorizontal: 20,
  },
  exploreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 24,
    marginTop: 20,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 3,
  },
  exploreButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
