import React, { useState, useEffect } from 'react';
import { useShopping } from '../context/ShoppingContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useResponsive } from '../hooks/useResponsive';
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import * as Clipboard from 'expo-clipboard';
import * as Speech from 'expo-speech';
import { COLORS } from '../theme/colors';
import { Meal, IngredientItem } from '../types';
import {
  getMealDetailById,
  parseMealIngredients,
  formatIngredientsForClipboard,
} from '../api/mealApi';
import { useFavorites } from '../context/FavoritesContext';
import LoadingView from '../components/LoadingView';
import ErrorView from '../components/ErrorView';

export const DetailScreen: React.FC = () => {
  const router = useRouter();
  const { idMeal, mealSummary } = useLocalSearchParams<{
    idMeal: string;
    mealSummary?: string;
  }>();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { heroHeight, isWideScreen, scaleFont } = useResponsive();
  const { addIngredientsFromMeal } = useShopping();

  const parsedSummary: Meal | null = React.useMemo(() => {
    if (!mealSummary) return null;
    try {
      return JSON.parse(mealSummary) as Meal;
    } catch {
      return null;
    }
  }, [mealSummary]);

  const [meal, setMeal] = useState<Meal | null>(parsedSummary);
  const [ingredients, setIngredients] = useState<IngredientItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [copiedFeedback, setCopiedFeedback] = useState<boolean>(false);

  const favorited = isFavorite(idMeal);

  const fetchDetail = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await getMealDetailById(idMeal);
      setMeal(data);
      const parsed = parseMealIngredients(data);
      setIngredients(parsed);
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal memuat detail resep masakan.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
    return () => {
      Speech.stop();
    };
  }, [idMeal]);

  // Scope 3: Simpan / Hapus dari Favorit lokal
  const handleToggleFavorite = async () => {
    if (!meal) return;
    await toggleFavorite(meal);
  };

  // Tambah bahan ke daftar belanja
  const handleAddToShoppingList = async () => {
    if (!meal || ingredients.length === 0) return;
    const count = await addIngredientsFromMeal(meal.strMeal, ingredients);
    Alert.alert(
      'Ditambahkan ke Daftar Belanja 🛒',
      `${count} bahan untuk "${meal.strMeal}" berhasil dimasukkan ke tab Belanja.`
    );
  };

  // Scope 5: Salin bahan ke clipboard menggunakan expo-clipboard
  const handleCopyIngredients = async () => {
    if (!meal || ingredients.length === 0) return;
    const textToCopy = formatIngredientsForClipboard(meal.strMeal, ingredients);
    await Clipboard.setStringAsync(textToCopy);

    setCopiedFeedback(true);
    setTimeout(() => setCopiedFeedback(false), 2500);

    Alert.alert(
      'Berhasil Disalin! 📋',
      `Daftar bahan untuk ${meal.strMeal} telah berhasil disalin ke papan klip (clipboard). Anda dapat menempelkannya di aplikasi Catatan atau pesan WhatsApp.`,
      [{ text: 'Selesai' }]
    );
  };

  // Scope 2: Buka YouTube menggunakan expo-linking
  const handleOpenYoutube = async () => {
    if (!meal?.strYoutube) {
      Alert.alert('Informasi', 'Video tutorial YouTube tidak tersedia untuk resep masakan ini.');
      return;
    }
    const supported = await Linking.canOpenURL(meal.strYoutube);
    if (supported) {
      await Linking.openURL(meal.strYoutube);
    } else {
      Alert.alert('Galat', 'Tidak dapat membuka tautan video YouTube.');
    }
  };

  // Fitur Audio: Pemandu Suara Perempuan Bahasa Indonesia menggunakan expo-speech
  const handleToggleSpeech = async () => {
    if (isSpeaking) {
      Speech.stop();
      setIsSpeaking(false);
      return;
    }

    if (!meal?.strInstructions) return;

    const voices = await Speech.getAvailableVoicesAsync();
    const indoVoices = voices.filter(
      (v) =>
        v.language.toLowerCase().includes('id-id') ||
        v.language.toLowerCase().includes('id_id') ||
        v.language.toLowerCase() === 'id'
    );

    const femaleKeywords = [
      'google bahasa indonesia',
      'gadis',
      'damayanti',
      'female',
      'idd',
      'ide',
      'dfz',
    ];
    const maleKeywords = ['ardi', 'male', 'idc'];

    const femaleIndoVoice =
      indoVoices.find((v) =>
        femaleKeywords.some(
          (kw) =>
            v.name.toLowerCase().includes(kw) ||
            v.identifier.toLowerCase().includes(kw)
        )
      ) ||
      indoVoices.find(
        (v) =>
          !maleKeywords.some(
            (kw) =>
              v.name.toLowerCase().includes(kw) ||
              v.identifier.toLowerCase().includes(kw)
          )
      ) ||
      indoVoices[0];

    const steps = getCleanInstructions();
    const speechText =
      steps.length > 0
        ? steps.map((step, idx) => `Langkah ${idx + 1}. ${step}`).join('. ')
        : meal.strInstructions;

    setIsSpeaking(true);
    Speech.speak(speechText, {
      language: 'id-ID',
      voice: femaleIndoVoice?.identifier,
      pitch: 1.05,
      rate: 0.95,
      onDone: () => setIsSpeaking(false),
      onStopped: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const getCleanInstructions = (): string[] => {
    if (!meal?.strInstructions) return [];
    return meal.strInstructions
      .split(/\r?\n/)
      .map((step) => step.trim())
      .filter((step) => step.length > 0 && !step.match(/^(INSTRUCTIONS)/i));
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace('/');
            }
          }}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="chevron-back" size={24} color={COLORS.textPrimary} />
          <Text style={styles.backText}>Kembali</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.favoriteButton, favorited && styles.favoriteActive]}
          onPress={handleToggleFavorite}
          activeOpacity={0.8}
        >
          <Ionicons
            name={favorited ? 'heart' : 'heart-outline'}
            size={20}
            color={favorited ? '#FFFFFF' : COLORS.primary}
          />
          <Text style={[styles.favoriteText, favorited && styles.favoriteTextActive]}>
            {favorited ? 'Tersimpan' : 'Simpan'}
          </Text>
        </TouchableOpacity>
      </View>

      {isLoading && !meal ? (
        <LoadingView message="Memuat resep lengkap..." />
      ) : errorMessage && !meal ? (
        <ErrorView title="Gagal Memuat Detail" message={errorMessage} onRetry={fetchDetail} />
      ) : (
        <ScrollView
          style={styles.scrollContainer}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Foto Masakan Indonesia */}
          <View style={[styles.imageWrapper, { height: heroHeight }]}>
            <Image
              source={{ uri: meal?.strMealThumb }}
              style={styles.heroImage}
              resizeMode="cover"
            />
            {favorited && (
              <View style={styles.savedBadge}>
                <Ionicons name="bookmark" size={14} color="#FFFFFF" style={{ marginRight: 4 }} />
                <Text style={styles.savedBadgeText}>Favorit Tersimpan</Text>
              </View>
            )}
          </View>

          {/* Info Masakan */}
          <View style={styles.infoSection}>
            <Text style={[styles.mealTitle, { fontSize: scaleFont(22) }]}>
              {meal?.strMeal}
            </Text>
            <View style={styles.metaRow}>
              {meal?.strCategory ? (
                <View style={styles.chipTag}>
                  <Ionicons name="restaurant" size={13} color={COLORS.primary} style={{ marginRight: 4 }} />
                  <Text style={styles.chipTagText}>{meal.strCategory}</Text>
                </View>
              ) : null}
              {meal?.strArea ? (
                <View style={styles.chipTag}>
                  <Ionicons name="location" size={13} color={COLORS.primaryDark} style={{ marginRight: 4 }} />
                  <Text style={styles.chipTagText}>Asal Daerah: {meal.strArea}</Text>
                </View>
              ) : null}
            </View>
          </View>

          {/* Pembungkus Responsif: 2 Kolom di Tablet/Desktop, 1 Kolom di HP */}
          <View
            style={
              isWideScreen
                ? { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 7 }
                : undefined
            }
          >
            {/* Card 1: Bahan dan Takaran + Tombol Belanja & Salin */}
            <View style={[styles.cardSection, isWideScreen && { flex: 1, marginHorizontal: 7 }]}>
              <View style={styles.sectionHeaderRow}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={styles.sectionTitle}>Bahan dan Takaran</Text>
                  <Text style={styles.sectionSubtitle}>{ingredients.length} Bahan dibutuhkan</Text>
                </View>

                <View style={{ flexDirection: 'row', gap: 6 }}>
                  <TouchableOpacity
                    style={styles.copyButton}
                    onPress={handleAddToShoppingList}
                    activeOpacity={0.8}
                  >
                    <Ionicons
                      name="cart-outline"
                      size={16}
                      color={COLORS.primary}
                      style={{ marginRight: 4 }}
                    />
                    <Text style={styles.copyButtonText}>+ Belanja</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.copyButton, copiedFeedback && styles.copyButtonActive]}
                    onPress={handleCopyIngredients}
                    activeOpacity={0.8}
                  >
                    <Ionicons
                      name={copiedFeedback ? 'checkmark-circle' : 'copy-outline'}
                      size={16}
                      color={copiedFeedback ? '#FFFFFF' : COLORS.primary}
                      style={{ marginRight: 6 }}
                    />
                    <Text
                      style={[
                        styles.copyButtonText,
                        copiedFeedback && styles.copyButtonTextActive,
                      ]}
                    >
                      {copiedFeedback ? 'Tersalin!' : 'Salin Bahan'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* List Bahan */}
              <View style={styles.ingredientsList}>
                {ingredients.map((item, index) => (
                  <View
                    key={index}
                    style={[
                      styles.ingredientRow,
                      index % 2 === 0 ? styles.rowEven : styles.rowOdd,
                    ]}
                  >
                    <View style={styles.ingredientLeft}>
                      <View style={styles.bulletDot} />
                      <Text style={styles.ingredientName}>{item.ingredient}</Text>
                    </View>
                    <Text style={styles.ingredientMeasure}>{item.measure}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Card 2: Langkah Memasak + Fitur Audio */}
            <View style={[styles.cardSection, isWideScreen && { flex: 1.3, marginHorizontal: 7 }]}>
              <View style={styles.sectionHeaderRow}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={styles.sectionTitle}>Langkah Memasak</Text>
                  <Text style={styles.sectionSubtitle}>Panduan memasak langkah demi langkah</Text>
                </View>

                <TouchableOpacity
                  style={[styles.audioButton, isSpeaking && styles.audioButtonActive]}
                  onPress={handleToggleSpeech}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={isSpeaking ? 'pause-circle' : 'volume-high-outline'}
                    size={18}
                    color={isSpeaking ? '#FFFFFF' : COLORS.primary}
                    style={{ marginRight: 6 }}
                  />
                  <Text style={[styles.audioButtonText, isSpeaking && styles.audioButtonTextActive]}>
                    {isSpeaking ? 'Hentikan' : 'Dengarkan'}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.instructionsContainer}>
                {getCleanInstructions().map((step, idx) => (
                  <View key={idx} style={styles.stepItem}>
                    <View style={styles.stepNumberBadge}>
                      <Text style={styles.stepNumberText}>{idx + 1}</Text>
                    </View>
                    <Text style={styles.stepText}>{step}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* Scope 2: Tombol Tonton di YouTube (expo-linking) */}
          {meal?.strYoutube ? (
            <TouchableOpacity
              style={styles.youtubeButton}
              onPress={handleOpenYoutube}
              activeOpacity={0.85}
            >
              <Ionicons name="logo-youtube" size={24} color="#FFFFFF" style={{ marginRight: 10 }} />
              <View>
                <Text style={styles.youtubeButtonTitle}>Tonton di YouTube</Text>
                <Text style={styles.youtubeButtonSub}>Tonton video tutorial memasak di YouTube</Text>
              </View>
            </TouchableOpacity>
          ) : null}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

export default DetailScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginLeft: 4,
  },
  favoriteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  favoriteActive: {
    backgroundColor: COLORS.danger,
    borderColor: COLORS.danger,
  },
  favoriteText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
    marginLeft: 6,
  },
  favoriteTextActive: {
    color: '#FFFFFF',
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 36,
  },
  imageWrapper: {
    width: '100%',
    height: 240,
    backgroundColor: '#E2E8F0',
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  savedBadge: {
    position: 'absolute',
    top: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  savedBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  infoSection: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  mealTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
    lineHeight: 28,
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  chipTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  chipTagText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  cardSection: {
    backgroundColor: '#FFFFFF',
    marginTop: 12,
    padding: 18,
    borderRadius: 16,
    marginHorizontal: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  copyButtonActive: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  copyButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  copyButtonTextActive: {
    color: '#FFFFFF',
  },
  audioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  audioButtonActive: {
    backgroundColor: COLORS.primary,
  },
  audioButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  audioButtonTextActive: {
    color: '#FFFFFF',
  },
  ingredientsList: {
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  ingredientRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  rowEven: {
    backgroundColor: '#FFFFFF',
  },
  rowOdd: {
    backgroundColor: '#F8FAFC',
  },
  ingredientLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 10,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
    marginRight: 10,
  },
  ingredientName: {
    fontSize: 14,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  ingredientMeasure: {
    fontSize: 13,
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
  instructionsContainer: {
    marginTop: 6,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  stepNumberBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  stepNumberText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 22,
    color: COLORS.textPrimary,
  },
  youtubeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.youtube,
    marginHorizontal: 14,
    marginTop: 18,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 14,
    shadowColor: COLORS.youtube,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  youtubeButtonTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  youtubeButtonSub: {
    color: '#FEE2E2',
    fontSize: 12,
    marginTop: 2,
  },
});