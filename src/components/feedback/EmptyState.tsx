import { PackageOpen } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { useAppTheme } from '../../theme/useAppTheme';
import { AppText, Button } from '../ui';

type EmptyStateProps = {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({
  actionLabel,
  message,
  onAction,
  title,
}: EmptyStateProps) {
  const { colors, iconSizes, spacing } = useAppTheme();

  return (
    <View style={[styles.container, { gap: spacing[3], padding: spacing[6] }]}>
      <PackageOpen color={colors.textMuted} size={iconSizes.xl} />
      <AppText align="center" variant="heading">
        {title}
      </AppText>
      <AppText align="center" tone="muted">
        {message}
      </AppText>
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} variant="secondary" />
      ) : null}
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
