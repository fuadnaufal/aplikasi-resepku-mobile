import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

export const SettingsScreen: React.FC = () => {
  const { themeMode, isDarkMode, colors, setThemeMode, toggleTheme } = useTheme();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View
        style={[
          styles.topBar,
          { backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>
          Pengaturan
        </Text>
        <Text style={[styles.screenSub, { color: colors.textSecondary }]}>
          Sesuaikan tema tampilan aplikasi ResepKU
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Kartu Pengaturan Tema */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.cardHeaderRow}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                Mode Tampilan
              </Text>
              <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
                Pilih tampilan terang (Light) atau gelap (Dark) agar nyaman di mata
              </Text>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={toggleTheme}
              trackColor={{ false: '#CBD5E1', true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          {/* Pilihan Kartu Light Mode & Dark Mode */}
          <View style={styles.modeGrid}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setThemeMode('light')}
              style={[
                styles.modeOption,
                {
                  backgroundColor:
                    themeMode === 'light' ? colors.primaryLight : colors.background,
                  borderColor:
                    themeMode === 'light' ? colors.primary : colors.border,
                },
              ]}
            >
              <Ionicons
                name="sunny"
                size={26}
                color={themeMode === 'light' ? colors.primary : colors.textMuted}
              />
              <Text
                style={[
                  styles.modeLabel,
                  {
                    color:
                      themeMode === 'light' ? colors.primary : colors.textPrimary,
                  },
                ]}
              >
                Light Mode
              </Text>
              <Text style={[styles.modeDesc, { color: colors.textSecondary }]}>
                Tampilan terang
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setThemeMode('dark')}
              style={[
                styles.modeOption,
                {
                  backgroundColor:
                    themeMode === 'dark' ? colors.primaryLight : colors.background,
                  borderColor:
                    themeMode === 'dark' ? colors.primary : colors.border,
                },
              ]}
            >
              <Ionicons
                name="moon"
                size={26}
                color={themeMode === 'dark' ? colors.primary : colors.textMuted}
              />
              <Text
                style={[
                  styles.modeLabel,
                  {
                    color:
                      themeMode === 'dark' ? colors.primary : colors.textPrimary,
                  },
                ]}
              >
                Dark Mode
              </Text>
              <Text style={[styles.modeDesc, { color: colors.textSecondary }]}>
                Tampilan gelap
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Kartu Info Aplikasi */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
            Tentang Aplikasi
          </Text>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
              Nama Aplikasi
            </Text>
            <Text style={[styles.infoValue, { color: colors.textPrimary }]}>
              ResepKU Nusantara
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
              Versi
            </Text>
            <Text style={[styles.infoValue, { color: colors.textPrimary }]}>
              1.0.0
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default SettingsScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 12,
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
  content: {
    padding: 16,
    gap: 14,
  },
  card: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  cardSubtitle: {
    fontSize: 12,
    marginTop: 3,
    lineHeight: 17,
  },
  modeGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  modeOption: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  modeLabel: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 8,
  },
  modeDesc: {
    fontSize: 11,
    marginTop: 2,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  infoLabel: {
    fontSize: 13,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '600',
  },
});