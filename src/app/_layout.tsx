import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { FavoritesProvider } from '../context/FavoritesContext';
import { ThemeProvider, useTheme } from '../context/ThemeContext';
import { ShoppingProvider } from '../context/ShoppingContext';

function RootContent() {
  const { isDarkMode, colors } = useTheme();

  return (
    <View
      style={[
        styles.outerContainer,
        { backgroundColor: isDarkMode ? '#020617' : '#E2E8F0' },
      ]}
    >
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      <View style={[styles.appContainer, { backgroundColor: colors.background }]}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="detail" />
        </Stack>
      </View>
    </View>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <FavoritesProvider>
        <ShoppingProvider>
          <RootContent />
        </ShoppingProvider>
      </FavoritesProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    alignItems: 'center',
  },
  appContainer: {
    flex: 1,
    width: '100%',
    maxWidth: 1140,
  },
});