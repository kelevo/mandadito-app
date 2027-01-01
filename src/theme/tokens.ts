export const PALETTE = {
  primary: '#7692FF',
  secondary: '#7486D6',
  tertiary: '#ABD2FA',
  surface: '#091540',
  surfaceCard: '#101D54',
  chipActive: '#1B2CC1',
  outlineSubtle: '#1E2D6B',
  primarySoft: '#EEF1FF',
  error: '#BA1A1A',
  white: '#FFFFFF',
  lightBorder: '#D8E0F8',
} as const;

export const WEEK_DYNAMIC_COLORS = [
  PALETTE.chipActive,
  PALETTE.primary,
  PALETTE.secondary,
  PALETTE.outlineSubtle,
] as const;

export interface AppThemeColors {
  background: string;
  card: string;
  cardMuted: string;
  cardActive: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textOnAccent: string;
  accent: string;
  primary: string;
  secondary: string;
  tertiary: string;
  border: string;
  borderSubtle: string;
  error: string;
  errorSoft: string;
  tabBarBg: string;
  tabBarInactive: string;
  inputBg: string;
}

export const lightTheme: AppThemeColors = {
  background: PALETTE.primarySoft,
  card: PALETTE.white,
  cardMuted: '#E6EBFC',
  cardActive: PALETTE.chipActive,
  textPrimary: PALETTE.surface,
  textSecondary: '#2C396B',
  textMuted: '#6C78A6',
  textOnAccent: PALETTE.white,
  accent: PALETTE.chipActive,
  primary: PALETTE.primary,
  secondary: PALETTE.secondary,
  tertiary: PALETTE.tertiary,
  border: PALETTE.surface,
  borderSubtle: PALETTE.lightBorder,
  error: PALETTE.error,
  errorSoft: PALETTE.white,
  tabBarBg: PALETTE.white,
  tabBarInactive: PALETTE.surface,
  inputBg: PALETTE.white,
};

export const darkTheme: AppThemeColors = {
  background: PALETTE.surface,
  card: PALETTE.surfaceCard,
  cardMuted: '#0D194A',
  cardActive: PALETTE.chipActive,
  textPrimary: PALETTE.primarySoft,
  textSecondary: PALETTE.tertiary,
  textMuted: PALETTE.secondary,
  textOnAccent: PALETTE.white,
  accent: PALETTE.primary,
  primary: PALETTE.primary,
  secondary: PALETTE.secondary,
  tertiary: PALETTE.tertiary,
  border: PALETTE.outlineSubtle,
  borderSubtle: PALETTE.outlineSubtle,
  error: PALETTE.error,
  errorSoft: '#2B1221',
  tabBarBg: PALETTE.surfaceCard,
  tabBarInactive: PALETTE.tertiary,
  inputBg: PALETTE.surfaceCard,
};
