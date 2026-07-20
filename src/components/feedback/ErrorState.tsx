import { CircleAlert } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { useAppTheme } from '../../theme/useAppTheme';
import { AppText, Button } from '../ui';

type ErrorStateProps = {
  title?: string;
  message: string;
  onRetry?: () => void;
};

export function ErrorState({
  message,
  onRetry,
  title = 'Terjadi kesalahan',
}: ErrorStateProps) {
  const { colors, iconSizes, spacing } = useAppTheme();

  return (
    <View style={[styles.container, { gap: spacing[3], padding: spacing[6] }]}>
      <CircleAlert color={colors.danger} size={iconSizes.xl} />
      <AppText align="center" variant="heading">
        {title}
      </AppText>
      <AppText align="center" tone="muted">
        {message}
      </AppText>
      {onRetry ? <Button label="Coba lagi" onPress={onRetry} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
