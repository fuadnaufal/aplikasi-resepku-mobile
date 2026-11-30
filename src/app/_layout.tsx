import React from 'react';
import { Stack } from 'expo-router';
import { FavoritesProvider } from '../context/FavoritesContext';
import '../global.css'; // Hapus baris ini jika sebelumnya tidak diimpor di _layout.tsx

export default function RootLayout() {
  return (
    <FavoritesProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="detail" />
        <Stack.Screen name="favorites" />
      </Stack>
    </FavoritesProvider>
  );
}
