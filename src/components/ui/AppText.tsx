import type { PropsWithChildren } from 'react';
import { Text, type TextProps } from 'react-native';

import {
  type ThemeColors,
  type TypographyVariant,
} from '../../theme/tokens';
import { useAppTheme } from '../../theme/useAppTheme';

export type AppTextTone =
  | 'default'
  | 'muted'
  | 'subtle'
  | 'primary'
  | 'accent'
  | 'success'
  | 'danger'
  | 'inverse';

export type AppTextProps = PropsWithChildren<
  TextProps & {
    variant?: TypographyVariant;
    tone?: AppTextTone;
    align?: 'left' | 'center' | 'right';
  }
>;

const toneColor: Record<AppTextTone, keyof ThemeColors> = {
  default: 'text',
  muted: 'textMuted',
  subtle: 'textSubtle',
  primary: 'primary',
  accent: 'accent',
  success: 'success',
  danger: 'danger',
  inverse: 'onPrimary',
};

export function AppText({
  align,
  children,
  style,
  tone = 'default',
  variant = 'body',
  ...props
}: AppTextProps) {
  const { colors, typography } = useAppTheme();

  return (
    <Text
      {...props}
      style={[
        typography[variant],
        { color: colors[toneColor[tone]], textAlign: align },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
