import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const useResponsive = () => {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const isSmallPhone = width < 375;
  const isTablet = width >= 640 && width < 1024;
  const isDesktop = width >= 1024;
  const isWideScreen = isTablet || isDesktop;

  // Jumlah kolom katalog resep otomatis menyesuaikan lebar layar
  const numColumns = isDesktop ? 3 : isTablet ? 2 : 1;

  // Tinggi gambar hero pada halaman detail menyesuaikan tinggi & lebar layar
  const heroHeight = isDesktop
    ? 360
    : isTablet
    ? 300
    : Math.min(250, Math.max(190, Math.round(height * 0.28)));

  // Penyesuaian skala teks tipis untuk layar HP kecil (< 375px)
  const scaleFont = (size: number) =>
    isSmallPhone ? Math.round(size * 0.92) : size;

  return {
    width,
    height,
    insets,
    isSmallPhone,
    isTablet,
    isDesktop,
    isWideScreen,
    numColumns,
    heroHeight,
    scaleFont,
  };
};