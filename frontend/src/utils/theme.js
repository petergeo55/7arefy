// src/utils/theme.js
import { Dimensions, Platform, useColorScheme } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const LIGHT_COLORS = {
  primary: '#D85A30',
  primaryLight: '#FAECE7',
  primaryDark: '#993C1D',
  secondary: '#1a1a2e',

  success: '#3B6D11',
  successLight: '#EAF3DE',
  warning: '#854F0B',
  warningLight: '#FAEEDA',
  error: '#A32D2D',
  errorLight: '#FCEBEB',
  info: '#185FA5',
  infoLight: '#E6F1FB',

  background: '#FFFFFF',
  backgroundSecondary: '#F5F5F3',
  backgroundTertiary: '#EFEFED',

  text: '#1A1A1A',
  textSecondary: '#6B6B6B',
  textTertiary: '#9B9B9B',
  textInverse: '#FFFFFF',

  border: '#E5E5E3',
  borderLight: '#F0F0EE',

  star: '#EF9F27',
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',

  // Avatars
  avatarBlue: { bg: '#E6F1FB', text: '#185FA5' },
  avatarGreen: { bg: '#EAF3DE', text: '#3B6D11' },
  avatarAmber: { bg: '#FAEEDA', text: '#633806' },
  avatarCoral: { bg: '#FAECE7', text: '#993C1D' },
  avatarPink: { bg: '#FBEAF0', text: '#72243E' },
};

const DARK_COLORS = {
  primary: '#E8714A',           // brighter for visibility on dark bg
  primaryLight: '#3D1F14',      // dark tint instead of washed-out light
  primaryDark: '#C0502A',
  secondary: '#9BA3C8',         // was near-black — now visible on dark bg

  success: '#7BC44B',           // lightened from #3B6D11 — readable on dark bg
  successLight: '#1E3A0E',
  warning: '#E8A24A',           // lightened from #854F0B — readable on dark bg
  warningLight: '#3A2205',
  error: '#E05555',             // lightened from #A32D2D — readable on dark bg
  errorLight: '#3A1010',
  info: '#5B9FE0',              // lightened from #185FA5 — readable on dark bg
  infoLight: '#0F2A4A',

  background: '#121212',        // true dark baseline
  backgroundSecondary: '#1E1E1E',
  backgroundTertiary: '#2A2A2A',

  text: '#F0F0F0',              // slightly off-white, easier on eyes than pure white
  textSecondary: '#A0A0A0',
  textTertiary: '#6A6A6A',
  textInverse: '#1A1A1A',

  border: '#333333',
  borderLight: '#252525',

  star: '#EF9F27',
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',

  // Avatars — dark-safe backgrounds with high-contrast text
  avatarBlue: { bg: '#1A3A52', text: '#82C4F8' },
  avatarGreen: { bg: '#1A3A10', text: '#86D45A' },
  avatarAmber: { bg: '#3A2808', text: '#FFCA7A' },
  avatarCoral: { bg: '#3A1A0C', text: '#FF8C60' },
  avatarPink: { bg: '#3A1228', text: '#F472B6' },
};

// useTheme: always returns the correct color set for the active color scheme.
export const useTheme = () => {
  const colorScheme = useColorScheme();
  return colorScheme === 'dark' ? DARK_COLORS : LIGHT_COLORS;
};

export const FONTS = {
  regular: Platform.OS === 'ios' ? 'System' : 'Roboto',
  medium: Platform.OS === 'ios' ? 'System' : 'Roboto-Medium',
  bold: Platform.OS === 'ios' ? 'System' : 'Roboto-Bold',

  sizes: {
    xs: 11,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 18,
    xxl: 22,
    xxxl: 28,
    display: 34,
  },

  weights: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const RADIUS = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
  round: 999,
};

export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
  },
};

export const SCREEN = {
  width: SCREEN_WIDTH,
  height: SCREEN_HEIGHT,
};

// makeCommonStyles: builds the styles object from a given color set.
export const makeCommonStyles = (colors) => ({
  flex1: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  card: {
    backgroundColor: colors.backgroundSecondary,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOWS.sm,
  },
  input: {
    borderWidth: 0.5,
    borderColor: colors.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    fontSize: FONTS.sizes.md,
    color: colors.text,
    backgroundColor: colors.backgroundSecondary,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: colors.white,
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.medium,
  },
});

// useCommonStyles: hook that returns theme-aware styles.
export const useCommonStyles = () => makeCommonStyles(useTheme());

// Kept for backwards compatibility — always light theme.
export const COLORS = LIGHT_COLORS;
export const commonStyles = makeCommonStyles(LIGHT_COLORS);
