import type { PropsWithChildren } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { useAppTheme } from '../../theme/useAppTheme';

type GradientSurfaceProps = PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
  tone?: 'brand' | 'accent';
}>;

export function GradientSurface({ children, style, tone = 'brand' }: GradientSurfaceProps) {
  const { colors, radii } = useAppTheme();
  const gradientColors = tone === 'brand'
    ? [colors.brandGradientStart, colors.brandGradientEnd] as const
    : [colors.accentGradientStart, colors.accentGradientEnd] as const;

  return (
    <LinearGradient
      colors={gradientColors}
      end={{ x: 1, y: 1 }}
      start={{ x: 0, y: 0 }}
      style={[{ borderRadius: radii.lg }, style]}
    >
      {children}
    </LinearGradient>
  );
}
