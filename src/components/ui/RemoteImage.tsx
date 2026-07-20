import { Image, type ImageProps } from 'expo-image';
import { ImageOff } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAppTheme } from '../../theme/useAppTheme';
import { AppText } from './AppText';

type RemoteImageProps = Omit<ImageProps, 'source' | 'style' | 'onError'> & {
  uri?: string | null;
  style?: ImageProps['style'];
  fallbackLabel?: string;
};

export function RemoteImage({
  accessibilityLabel,
  contentFit = 'cover',
  fallbackLabel = 'Gambar tidak tersedia',
  style,
  transition = 180,
  uri,
  ...props
}: RemoteImageProps) {
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const { colors, iconSizes, radii, spacing } = useAppTheme();
  const hasImage = Boolean(uri) && failedUri !== uri;

  if (!hasImage) {
    return (
      <View
        accessibilityLabel={fallbackLabel}
        accessibilityRole="image"
        style={[
          styles.fallback,
          {
            gap: spacing[2],
            borderRadius: radii.md,
            backgroundColor: colors.imagePlaceholder,
          },
          style,
        ]}
      >
        <ImageOff color={colors.textMuted} size={iconSizes.lg} />
        <AppText align="center" tone="muted" variant="caption">
          {fallbackLabel}
        </AppText>
      </View>
    );
  }

  return (
    <Image
      {...props}
      accessibilityLabel={accessibilityLabel}
      cachePolicy="memory-disk"
      contentFit={contentFit}
      onError={() => setFailedUri(uri ?? null)}
      source={uri}
      style={style}
      transition={transition}
    />
  );
}

const styles = StyleSheet.create({
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
