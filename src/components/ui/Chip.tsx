import { Pressable } from 'react-native';

import { useAppTheme } from '../../theme/useAppTheme';
import { AppText } from './AppText';

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
};

export function Chip({ label, onPress, selected = false }: ChipProps) {
  const { colors, radii, sizes, spacing } = useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: sizes.touchTarget,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: spacing[4],
        borderRadius: radii.pill,
        borderWidth: 1,
        borderColor: selected ? colors.primary : colors.borderStrong,
        backgroundColor: selected
          ? colors.infoSurface
          : pressed
            ? colors.surfaceMuted
            : colors.surface,
      })}
    >
      <AppText
        variant="label"
        style={{ color: selected ? colors.primary : colors.textSubtle }}
      >
        {label}
      </AppText>
    </Pressable>
  );
}
