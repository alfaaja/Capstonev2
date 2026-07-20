import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { useAppTheme } from '../../theme/useAppTheme';

export type IconButtonProps = Omit<
  PressableProps,
  'children' | 'style' | 'accessibilityLabel'
> & {
  icon: LucideIcon;
  accessibilityLabel: string;
  tone?: 'default' | 'primary' | 'inverse' | 'brand';
  size?: 'sm' | 'md' | 'lg';
};

export function IconButton({
  accessibilityLabel,
  disabled,
  icon: Icon,
  size = 'md',
  tone = 'default',
  ...props
}: IconButtonProps) {
  const { colors, iconSizes, radii, sizes } = useAppTheme();
  const color = disabled
    ? colors.onDisabled
    : tone === 'primary'
      ? colors.primary
      : tone === 'brand'
        ? colors.onBrand
        : tone === 'inverse'
          ? colors.onPrimary
          : colors.text;
  const iconSize =
    size === 'sm' ? iconSizes.sm : size === 'lg' ? iconSizes.lg : iconSizes.md;

  return (
    <Pressable
      {...props}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={Boolean(disabled)}
      hitSlop={4}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: sizes.touchTarget,
          minWidth: sizes.touchTarget,
          borderRadius: radii.pill,
          backgroundColor: pressed ? colors.surfaceMuted : 'transparent',
        },
      ]}
    >
      <Icon color={color} size={iconSize} strokeWidth={2} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
