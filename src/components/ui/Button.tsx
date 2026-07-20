import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useAppTheme } from '../../theme/useAppTheme';
import { AppText } from './AppText';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export type ButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  disabled,
  fullWidth = false,
  label,
  leftIcon,
  loading = false,
  rightIcon,
  size = 'md',
  style,
  variant = 'primary',
  ...props
}: ButtonProps) {
  const { colors, radii, sizes, spacing } = useAppTheme();
  const isDisabled = disabled || loading;
  const height = size === 'lg' ? sizes.buttonLarge : sizes.touchTarget;
  const horizontalPadding = size === 'sm' ? spacing[3] : spacing[4];

  const resolveBackground = (pressed: boolean) => {
    if (isDisabled) return colors.disabled;
    if (variant === 'primary') {
      return pressed ? colors.primaryPressed : colors.primary;
    }
    if (variant === 'danger') {
      return pressed ? colors.dangerPressed : colors.danger;
    }
    if (variant === 'secondary') {
      return pressed ? colors.surfaceMuted : colors.surface;
    }
    return pressed ? colors.surfaceMuted : 'transparent';
  };

  const labelTone = isDisabled
    ? colors.onDisabled
    : variant === 'primary'
      ? colors.onPrimary
      : variant === 'danger'
        ? colors.onDanger
        : colors.primary;

  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: height,
          paddingHorizontal: horizontalPadding,
          borderRadius: radii.md,
          backgroundColor: resolveBackground(pressed),
          borderColor:
            variant === 'secondary' ? colors.borderStrong : 'transparent',
        },
        fullWidth && styles.fullWidth,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={labelTone} />
      ) : (
        <View style={styles.content}>
          {leftIcon}
          <AppText variant="label" style={{ color: labelTone }}>
            {label}
          </AppText>
          {rightIcon}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
});
