import { Image } from 'expo-image';
import { ArrowLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAppTheme } from '../../theme/useAppTheme';
import { AppText, IconButton } from '../ui';

type AppHeaderProps = {
  title?: string;
  onBack?: () => void;
  actions?: ReactNode;
  showBrand?: boolean;
};

const brandLogo = require('../../../assets/images/ja-bordir-logo.jpg');

export function AppHeader({
  actions,
  onBack,
  showBrand = false,
  title,
}: AppHeaderProps) {
  const { colors, spacing } = useAppTheme();

  return (
    <View
      style={[
        styles.container,
        {
          minHeight: 56,
          paddingHorizontal: spacing[4],
          backgroundColor: colors.brandSurface,
        },
      ]}
    >
      <View style={styles.leading}>
        {onBack ? (
          <IconButton
            accessibilityLabel="Kembali"
            icon={ArrowLeft}
            onPress={onBack}
            tone="brand"
          />
        ) : null}
        {showBrand ? (
          <Image
            accessibilityLabel="JA Bordir"
            contentFit="cover"
            source={brandLogo}
            style={styles.logo}
          />
        ) : null}
        {title ? (
          <AppText
            numberOfLines={1}
            style={{ color: colors.onBrand }}
            variant="heading"
          >
            {title}
          </AppText>
        ) : null}
      </View>
      {actions ? <View style={styles.actions}>{actions}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leading: {
    minWidth: 0,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 44,
    height: 44,
    borderRadius: 8,
  },
});
