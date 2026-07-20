import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useAppTheme } from '../../theme/useAppTheme';
import { AppText } from '../ui';

export function LoadingState({ label = 'Memuat...' }: { label?: string }) {
  const { colors, spacing } = useAppTheme();

  return (
    <View style={[styles.container, { gap: spacing[3], padding: spacing[6] }]}>
      <ActivityIndicator color={colors.primary} size="large" />
      <AppText align="center" tone="muted">
        {label}
      </AppText>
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
