import type { PropsWithChildren } from 'react';
import {
  Pressable,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useAppTheme } from '../../theme/useAppTheme';

type CardProps = PropsWithChildren<{
  onPress?: PressableProps['onPress'];
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  elevated?: boolean;
}>;

export function Card({
  accessibilityLabel,
  children,
  elevated = false,
  onPress,
  style,
}: CardProps) {
  const { colors, radii, shadows, spacing } = useAppTheme();
  const cardStyle: StyleProp<ViewStyle> = [
    {
      padding: spacing[4],
      borderRadius: radii.lg,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: elevated ? colors.surfaceElevated : colors.surface,
    },
    elevated && shadows.sm,
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [cardStyle, pressed && { opacity: 0.86 }]}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}
