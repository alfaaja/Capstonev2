import { Search, X } from 'lucide-react-native';

import { useAppTheme } from '../../theme/useAppTheme';
import { IconButton } from './IconButton';
import { TextField, type TextFieldProps } from './TextField';

export type SearchFieldProps = Omit<
  TextFieldProps,
  'leftAccessory' | 'rightAccessory'
>;

export function SearchField({
  accessibilityLabel = 'Cari produk',
  onChangeText,
  placeholder = 'Cari produk...',
  value,
  ...props
}: SearchFieldProps) {
  const { colors, iconSizes } = useAppTheme();

  return (
    <TextField
      {...props}
      accessibilityLabel={accessibilityLabel}
      autoCapitalize="none"
      enterKeyHint="search"
      leftAccessory={
        <Search color={colors.textMuted} size={iconSizes.md} strokeWidth={2} />
      }
      onChangeText={onChangeText}
      placeholder={placeholder}
      returnKeyType="search"
      rightAccessory={
        value ? (
          <IconButton
            accessibilityLabel="Hapus pencarian"
            icon={X}
            onPress={() => onChangeText?.('')}
            size="sm"
          />
        ) : undefined
      }
      value={value}
    />
  );
}
