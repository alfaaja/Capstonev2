import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react-native';

import { IconButton } from './IconButton';
import { TextField, type TextFieldProps } from './TextField';

export type PasswordFieldProps = Omit<
  TextFieldProps,
  'secureTextEntry' | 'rightAccessory'
>;

export function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <TextField
      autoCapitalize="none"
      autoComplete="password"
      {...props}
      secureTextEntry={!visible}
      rightAccessory={
        <IconButton
          accessibilityLabel={visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
          icon={visible ? EyeOff : Eye}
          onPress={() => setVisible((current) => !current)}
          size="sm"
        />
      }
    />
  );
}
