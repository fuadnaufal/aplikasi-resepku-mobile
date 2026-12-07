import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useShopping, ShoppingItem } from '../context/ShoppingContext';

export const ShoppingScreen: React.FC = () => {
  const { colors } = useTheme();
  const {
    items,
    uncheckedCount,
    addManualItem,
    toggleItem,
    removeItem,
    clearChecked,
    clearAll,
  } = useShopping();

  const [newIngredient, setNewIngredient] = useState('');
  const [newMeasure, setNewMeasure] = useState('');

  const checkedCount = items.length - uncheckedCount;

  const handleAdd = async () => {
    if (!newIngredient.trim()) return;
    await addManualItem(newIngredient, newMeasure);
    setNewIngredient('');
    setNewMeasure('');
    Keyboard.dismiss();
  };

  const handleConfirmClearAll = () => {
    Alert.alert(
      'Kosongkan Daftar Belanja',
      'Hapus semua bahan dari daftar belanja?',
      [
        { text: 'Batal', style: 'cancel' },
        { text: 'Hapus Semua', style: 'destructive', onPress: clearAll },
      ]
    );
  };

  const renderItem = ({ item }: { item: ShoppingItem }) => (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={() => toggleItem(item.id)}
      style={[
        styles.itemCard,
        {
          backgroundColor: colors.card,
          borderColor: item.checked ? colors.success : colors.border,
          opacity: item.checked ? 0.65 : 1,
        },
      ]}
    >
      <Ionicons
        name={item.checked ? 'checkbox' : 'square-outline'}
        size={24}
        color={item.checked ? colors.success : colors.primary}
        style={{ marginRight: 12 }}
      />

      <View style={{ flex: 1, paddingRight: 8 }}>
        <Text
          style={[
            styles.itemName,
            {
              color: colors.textPrimary,
              textDecorationLine: item.checked ? 'line-through' : 'none',
            },
          ]}
        >
          {item.ingredient}
        </Text>
        <View style={styles.metaRow}>
          <Text style={[styles.itemMeasure, { color: colors.primaryDark }]}>
            {item.measure}
          </Text>
          {item.mealName ? (
            <View
              style={[
                styles.mealBadge,
                { backgroundColor: colors.primaryLight },
              ]}
            >
              <Text
                numberOfLines={1}
                style={[styles.mealBadgeText, { color: colors.primary }]}
              >
                {item.mealName}
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      <TouchableOpacity
        onPress={() => removeItem(item.id)}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        style={{ padding: 4 }}
      >
        <Ionicons name="trash-outline" size={19} color={colors.danger} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View
        style={[
          styles.topBar,
          { backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        <View>
          <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>
            Daftar Belanja
          </Text>
          <Text style={[styles.screenSub, { color: colors.textSecondary }]}>
            {uncheckedCount} bahan belum dibeli • {checkedCount} selesai
          </Text>
        </View>

        {items.length > 0 && (
          <TouchableOpacity onPress={handleConfirmClearAll} style={{ padding: 6 }}>
            <Ionicons name="trash-bin-outline" size={21} color={colors.danger} />
          </TouchableOpacity>
        )}
      </View>

      {/* Form Tambah Bahan Manual */}
      <View
        style={[
          styles.inputCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <TextInput
          style={[
            styles.input,
            {
              flex: 2,
              backgroundColor: colors.background,
              color: colors.textPrimary,
              borderColor: colors.border,
            },
          ]}
          placeholder="Nama bahan (cth: Bawang Merah)"
          placeholderTextColor={colors.textMuted}
          value={newIngredient}
          onChangeText={setNewIngredient}
          onSubmitEditing={handleAdd}
        />
        <TextInput
          style={[
            styles.input,
            {
              flex: 1,
              backgroundColor: colors.background,
              color: colors.textPrimary,
              borderColor: colors.border,
            },
          ]}
          placeholder="Takaran"
          placeholderTextColor={colors.textMuted}
          value={newMeasure}
          onChangeText={setNewMeasure}
          onSubmitEditing={handleAdd}
        />
        <TouchableOpacity
          onPress={handleAdd}
          activeOpacity={0.85}
          style={[styles.addButton, { backgroundColor: colors.primary }]}
        >
          <Ionicons name="add" size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Tombol Bersihkan Item yang Sudah Dicentang */}
      {checkedCount > 0 && (
        <View style={styles.actionRow}>
          <TouchableOpacity
            onPress={clearChecked}
            style={[
              styles.clearCheckedBtn,
              { backgroundColor: colors.primaryLight, borderColor: colors.primary },
            ]}
          >
            <Ionicons
              name="checkmark-done"
              size={16}
              color={colors.primary}
              style={{ marginRight: 6 }}
            />
            <Text style={[styles.clearCheckedText, { color: colors.primary }]}>
              Hapus {checkedCount} Bahan Sudah Dibeli
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Daftar Belanja */}
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View
              style={[
                styles.emptyIconCircle,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Ionicons name="cart-outline" size={44} color={colors.textMuted} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
              Daftar Belanja Kosong
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
              Tambahkan bahan secara manual di atas, atau buka resep favorit Anda lalu tekan tombol "+ Belanja".
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

export default ShoppingScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  inputCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginTop: 14,
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  input: {
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    fontSize: 13,
  },
  addButton: {
    width: 42,
    height: 42,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionRow: {
    paddingHorizontal: 16,
    marginTop: 10,
    alignItems: 'flex-end',
  },
  clearCheckedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  clearCheckedText: {
    fontSize: 12,
    fontWeight: '700',
  },
  listContent: {
    padding: 16,
    paddingBottom: 28,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  itemMeasure: {
    fontSize: 12,
    fontWeight: '600',
  },
  mealBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    maxWidth: 180,
  },
  mealBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    marginTop: 36,
  },
  emptyIconCircle: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 19,
  },
});