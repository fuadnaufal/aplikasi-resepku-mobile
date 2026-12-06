import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { FavoritesProvider } from '../context/FavoritesContext';
import '../global.css'; // Hapus baris ini jika sebelumnya tidak diimpor di _layout.tsx

export default function RootLayout() {
  return (
    <FavoritesProvider>
      <View style={styles.outerContainer}>
        <View style={styles.appContainer}>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="detail" />
          </Stack>
        </View>
      </View>
    </FavoritesProvider>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
  },
  appContainer: {
    flex: 1,
    width: '100%',
    maxWidth: 600,
    backgroundColor: '#FFFFFF',
  },
});