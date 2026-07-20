import { ActivityIndicator, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { AppText } from '../../../components/ui';
import { Screen } from '../../../components/layout';
import { useAppTheme } from '../../../theme/useAppTheme';

export function BootstrapScreen() {
  const { colors, radii, spacing } = useAppTheme();
  return (
    <Screen edges={['top', 'right', 'bottom', 'left']} style={{ backgroundColor: colors.brandSurface }}>
      <StatusBar style="light" />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing[4], padding: spacing[6] }}>
        <View style={{ width: 104, height: 104, borderRadius: radii.xl, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accent }}><AppText variant="display" style={{ color: colors.onAccent }}>JA</AppText></View>
        <View style={{ alignItems: 'center', gap: spacing[1] }}><AppText variant="display" style={{ color: colors.onBrand, letterSpacing: 2 }}>BORDIR</AppText><AppText align="center" tone="inverse" variant="caption" style={{ opacity: 0.62 }}>SALATIGA · JAWA TENGAH</AppText></View>
        <ActivityIndicator color={colors.accent} style={{ marginTop: spacing[5] }} />
        <AppText align="center" tone="inverse" variant="caption" style={{ opacity: 0.55 }}>Memulihkan sesi...</AppText>
      </View>
    </Screen>
  );
}
