import type { TextStyle, ViewStyle } from 'react-native';

export const palette = {
  navy: '#1B3A6B',
  navyDark: '#0D2548',
  navyDeeper: '#0A1929',
  orange: '#F97316',
  orangeDark: '#EA6500',
  orangeLight: '#FED7AA',
  appBackground: '#F4F6FA',
  white: '#FFFFFF',
  black: '#000000',
  gray50: '#F8FAFC',
  gray100: '#F0F4F8',
  gray200: '#DEE1E6',
  gray300: '#CBD5E1',
  gray500: '#64748B',
  gray700: '#334155',
  gray900: '#0F172A',
  success: '#22C55E',
  warning: '#F59E0B',
  danger: '#EF4444',
  info: '#3B82F6',
} as const;

export const spacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const iconSizes = {
  sm: 16,
  md: 20,
  lg: 24,
  xl: 28,
} as const;

export const sizes = {
  touchTarget: 44,
  field: 48,
  button: 48,
  buttonLarge: 52,
} as const;

export const fontFamilies = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
} as const;

export type TypographyVariant =
  | 'display'
  | 'title'
  | 'heading'
  | 'body'
  | 'label'
  | 'caption';

export const typography: Record<TypographyVariant, TextStyle> = {
  display: {
    fontFamily: fontFamilies.extrabold,
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.5,
  },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: 24,
    lineHeight: 32,
    letterSpacing: -0.25,
  },
  heading: {
    fontFamily: fontFamilies.semibold,
    fontSize: 18,
    lineHeight: 26,
  },
  body: {
    fontFamily: fontFamilies.regular,
    fontSize: 15,
    lineHeight: 23,
  },
  label: {
    fontFamily: fontFamilies.semibold,
    fontSize: 14,
    lineHeight: 20,
  },
  caption: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    lineHeight: 18,
  },
};

export const shadows: Record<'none' | 'sm' | 'md', ViewStyle> = {
  none: {},
  sm: {
    shadowColor: palette.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  md: {
    shadowColor: palette.black,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  },
};

export type ThemeColors = {
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceMuted: string;
  text: string;
  textMuted: string;
  textSubtle: string;
  border: string;
  borderStrong: string;
  brandSurface: string;
  onBrand: string;
  primary: string;
  primaryPressed: string;
  onPrimary: string;
  accent: string;
  accentPressed: string;
  onAccent: string;
  success: string;
  successSurface: string;
  warning: string;
  warningSurface: string;
  danger: string;
  dangerPressed: string;
  dangerSurface: string;
  onDanger: string;
  info: string;
  infoSurface: string;
  disabled: string;
  onDisabled: string;
  inputBackground: string;
  imagePlaceholder: string;
  overlay: string;
  brandGradientStart: string;
  brandGradientEnd: string;
  accentGradientStart: string;
  accentGradientEnd: string;
};

export type AppTheme = {
  colors: ThemeColors;
  isDark: boolean;
  statusBarStyle: 'light' | 'dark';
  spacing: typeof spacing;
  radii: typeof radii;
  iconSizes: typeof iconSizes;
  sizes: typeof sizes;
  typography: typeof typography;
  shadows: typeof shadows;
};

const lightColors: ThemeColors = {
  background: palette.appBackground,
  surface: palette.white,
  surfaceElevated: palette.white,
  surfaceMuted: palette.gray50,
  text: palette.gray900,
  textMuted: palette.gray500,
  textSubtle: palette.gray700,
  border: palette.gray200,
  borderStrong: palette.gray300,
  brandSurface: palette.navy,
  onBrand: palette.white,
  primary: palette.orange,
  primaryPressed: palette.orangeDark,
  onPrimary: palette.white,
  accent: palette.orange,
  accentPressed: palette.orangeDark,
  onAccent: palette.navyDeeper,
  success: '#15803D',
  successSurface: '#DCFCE7',
  warning: '#B45309',
  warningSurface: '#FEF3C7',
  danger: '#DC2626',
  dangerPressed: '#B91C1C',
  dangerSurface: '#FEE2E2',
  onDanger: palette.white,
  info: '#2563EB',
  infoSurface: '#DBEAFE',
  disabled: palette.gray200,
  onDisabled: palette.gray500,
  inputBackground: palette.white,
  imagePlaceholder: palette.gray200,
  overlay: 'rgba(10, 25, 41, 0.56)',
  brandGradientStart: palette.navy,
  brandGradientEnd: palette.navyDark,
  accentGradientStart: palette.orange,
  accentGradientEnd: palette.orangeDark,
};

const darkColors: ThemeColors = {
  background: palette.navyDeeper,
  surface: palette.navyDark,
  surfaceElevated: '#16345D',
  surfaceMuted: '#102C50',
  text: palette.white,
  textMuted: '#B5C0D0',
  textSubtle: '#D7DFEA',
  border: '#2B4A72',
  borderStrong: '#46658D',
  brandSurface: palette.navyDark,
  onBrand: palette.white,
  primary: palette.orange,
  primaryPressed: palette.orangeDark,
  onPrimary: palette.navyDeeper,
  accent: '#FB923C',
  accentPressed: palette.orange,
  onAccent: palette.navyDeeper,
  success: '#4ADE80',
  successSurface: '#153E2B',
  warning: '#FBBF24',
  warningSurface: '#493512',
  danger: '#F87171',
  dangerPressed: '#EF4444',
  dangerSurface: '#4B2028',
  onDanger: palette.navyDeeper,
  info: '#60A5FA',
  infoSurface: '#183A62',
  disabled: '#2B4A72',
  onDisabled: '#91A1B8',
  inputBackground: '#102C50',
  imagePlaceholder: '#23476F',
  overlay: 'rgba(0, 0, 0, 0.68)',
  brandGradientStart: palette.navyDeeper,
  brandGradientEnd: palette.navyDark,
  accentGradientStart: '#FB923C',
  accentGradientEnd: palette.orange,
};

export function createAppTheme(isDark: boolean): AppTheme {
  return {
    colors: isDark ? darkColors : lightColors,
    isDark,
    statusBarStyle: isDark ? 'light' : 'dark',
    spacing,
    radii,
    iconSizes,
    sizes,
    typography,
    shadows,
  };
}
