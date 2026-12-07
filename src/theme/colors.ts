export const LIGHT_COLORS = {
  primary: '#EA580C',
  primaryLight: '#FFF7ED',
  primaryDark: '#C2410C',
  background: '#F8FAFC',
  card: '#FFFFFF',
  rowOdd: '#F8FAFC',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  border: '#E2E8F0',
  shadow: '#000000',
  danger: '#EF4444',
  success: '#10B981',
  youtube: '#FF0000',
};

export const DARK_COLORS = {
  primary: '#F97316',
  primaryLight: '#2A1810',
  primaryDark: '#FB923C',
  background: '#0F172A',
  card: '#1E293B',
  rowOdd: '#162032',
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#64748B',
  border: '#334155',
  shadow: '#000000',
  danger: '#F87171',
  success: '#34D399',
  youtube: '#FF0000',
};

export type ThemeColors = typeof LIGHT_COLORS;

// Tetap dipertahankan untuk kompatibilitas file yang belum memakai useTheme()
export const COLORS = LIGHT_COLORS;