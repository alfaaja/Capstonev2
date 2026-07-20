import type { ReactNode } from 'react';
import { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { fontFamilies } from '../../theme/tokens';
import { useAppTheme } from '../../theme/useAppTheme';
import { AppText } from './AppText';

export type TextFieldProps = Omit<TextInputProps, 'style'> & {
  label?: string;
  helperText?: string;
  errorText?: string;
  leftAccessory?: ReactNode;
  rightAccessory?: ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
};

export function TextField({
  containerStyle,
  editable = true,
  errorText,
  helperText,
  inputStyle,
  label,
  leftAccessory,
  onBlur,
  onFocus,
  placeholder,
  rightAccessory,
  ...props
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const { colors, radii, sizes, spacing } = useAppTheme();
  const borderColor = errorText
    ? colors.danger
    : focused
      ? colors.primary
      : colors.borderStrong;
  const supportingText = errorText ?? helperText;

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label ? <AppText variant="label">{label}</AppText> : null}
      <View
        style={[
          styles.inputFrame,
          {
            minHeight: sizes.field,
            paddingHorizontal: spacing[3],
            borderRadius: radii.md,
            borderColor,
            backgroundColor: editable ? colors.inputBackground : colors.disabled,
          },
        ]}
      >
        {leftAccessory}
        <TextInput
          {...props}
          accessibilityHint={errorText ?? helperText}
          editable={editable}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.primary}
          style={[
            styles.input,
            {
              color: editable ? colors.text : colors.onDisabled,
              fontFamily: fontFamilies.regular,
            },
            inputStyle,
          ]}
        />
        {rightAccessory}
      </View>
      {supportingText ? (
        <AppText variant="caption" tone={errorText ? 'danger' : 'muted'}>
          {supportingText}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: 'stretch',
    gap: 6,
  },
  inputFrame: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
  },
  input: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 0,
    fontSize: 15,
    lineHeight: 21,
  },
});
