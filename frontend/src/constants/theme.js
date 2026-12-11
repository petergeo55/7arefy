// src/constants/theme.js
export const COLORS = {
  primary: '#D85A30',
  primaryDark: '#993C1D',
  primaryLight: '#FAECE7',
  primaryMid: '#F0997B',

  secondary: '#1a1a2e',
  secondaryLight: '#2d2d44',

  success: '#1D9E75',
  successLight: '#EAF3DE',
  warning: '#EF9F27',
  warningLight: '#FAEEDA',
  error: '#E24B4A',
  errorLight: '#FCEBEB',
  info: '#378ADD',
  infoLight: '#E6F1FB',

  white: '#FFFFFF',
  black: '#000000',
  gray50: '#F9FAFB',
  gray100: '#F3F4F6',
  gray200: '#E5E7EB',
  gray300: '#D1D5DB',
  gray400: '#9CA3AF',
  gray500: '#6B7280',
  gray600: '#4B5563',
  gray700: '#374151',
  gray800: '#1F2937',
  gray900: '#111827',

  background: '#F8F7F4',
  surface: '#FFFFFF',
  border: 'rgba(0,0,0,0.08)',
  borderDark: 'rgba(0,0,0,0.15)',

  // Status colors
  pending: '#EF9F27',
  accepted: '#378ADD',
  inProgress: '#D85A30',
  completed: '#1D9E75',
  cancelled: '#E24B4A',
  rejected: '#E24B4A',
};

export const FONTS = {
  regular: 'System',
  medium: 'System',
  bold: 'System',
  // For Arabic: these map to Cairo or Tajawal font family
  ar: {
    regular: 'System',
    medium: 'System',
    bold: 'System',
  }
};

export const SIZES = {
  // Spacing
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,

  // Radius
  radiusSm: 8,
  radiusMd: 12,
  radiusLg: 16,
  radiusXl: 24,
  radiusFull: 999,

  // Typography
  caption: 11,
  small: 13,
  body: 15,
  subtitle: 17,
  title: 20,
  heading: 24,
  display: 30,

  // Component heights
  inputHeight: 52,
  buttonHeight: 52,
  navHeight: 60,
  headerHeight: 56,
};

export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
  },
};

// Category definitions with icons and colors
export const CATEGORIES = [
  { id: 'elec', icon: '⚡', name: 'Electrician', nameAr: 'كهربائي', color: '#185FA5', bg: '#E6F1FB' },
  { id: 'plumb', icon: '🔧', name: 'Plumber', nameAr: 'سباك', color: '#0F6E56', bg: '#E1F5EE' },
  { id: 'carp', icon: '🪚', name: 'Carpenter', nameAr: 'نجار', color: '#854F0B', bg: '#FAEEDA' },
  { id: 'paint', icon: '🎨', name: 'Painter', nameAr: 'نقاش', color: '#993556', bg: '#FBEAF0' },
  { id: 'ac', icon: '❄️', name: 'AC Technician', nameAr: 'تقني تكييف', color: '#185FA5', bg: '#E6F1FB' },
  { id: 'clean', icon: '🧹', name: 'Cleaning', nameAr: 'تنظيف', color: '#3B6D11', bg: '#EAF3DE' },
  { id: 'tile', icon: '🏠', name: 'Tiling', nameAr: 'تبليط', color: '#534AB7', bg: '#EEEDFE' },
  { id: 'move', icon: '📦', name: 'Moving', nameAr: 'نقل عفش', color: '#5F5E5A', bg: '#F1EFE8' },
];

export const BOOKING_STATUS = {
  pending: { label: 'Pending', labelAr: 'قيد الانتظار', color: COLORS.warning, bg: COLORS.warningLight },
  accepted: { label: 'Accepted', labelAr: 'مقبول', color: COLORS.info, bg: COLORS.infoLight },
  in_progress: { label: 'In Progress', labelAr: 'جارٍ التنفيذ', color: COLORS.primary, bg: COLORS.primaryLight },
  completed: { label: 'Completed', labelAr: 'مكتمل', color: COLORS.success, bg: COLORS.successLight },
  cancelled: { label: 'Cancelled', labelAr: 'ملغي', color: COLORS.error, bg: COLORS.errorLight },
  rejected: { label: 'Rejected', labelAr: 'مرفوض', color: COLORS.error, bg: COLORS.errorLight },
};
