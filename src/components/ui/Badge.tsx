import { View } from 'react-native';

import { useAppTheme } from '../../theme/useAppTheme';
import { AppText } from './AppText';

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';

export function Badge({ label, tone = 'neutral' }: { label: string; tone?: BadgeTone }) {
  const { colors, radii, spacing } = useAppTheme();
  const backgroundColor =
    tone === 'success'
      ? colors.successSurface
      : tone === 'warning'
        ? colors.warningSurface
        : tone === 'danger'
          ? colors.dangerSurface
          : tone === 'primary'
            ? colors.warningSurface
            : colors.surfaceMuted;
  const color =
    tone === 'success'
      ? colors.success
      : tone === 'warning'
        ? colors.warning
        : tone === 'danger'
          ? colors.danger
          : tone === 'primary'
            ? colors.accent
            : colors.textMuted;

  return (
    <View
      accessibilityRole="text"
      style={{
        alignSelf: 'flex-start',
        paddingHorizontal: spacing[2],
        paddingVertical: spacing[1],
        borderRadius: radii.pill,
        backgroundColor,
      }}
    >
      <AppText variant="caption" style={{ color }}>
        {label}
      </AppText>
    </View>
  );
}
