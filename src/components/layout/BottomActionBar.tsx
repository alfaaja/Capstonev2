import type { PropsWithChildren } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppTheme } from '../../theme/useAppTheme';

export function BottomActionBar({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  const { bottom } = useSafeAreaInsets();
  const { colors, spacing } = useAppTheme();

  return <View style={[{ paddingHorizontal: spacing[4], paddingTop: spacing[3], paddingBottom: Math.max(bottom, spacing[3]), backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border }, style]}>{children}</View>;
}
