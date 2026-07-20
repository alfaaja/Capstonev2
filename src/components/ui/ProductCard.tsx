import { Star } from 'lucide-react-native';
import {
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useAppTheme } from '../../theme/useAppTheme';
import { AppText } from './AppText';
import { Badge } from './Badge';
import { Card } from './Card';
import { RemoteImage } from './RemoteImage';

export type ProductCardProps = {
  name: string;
  priceLabel: string;
  imageUrl?: string | null;
  badgeLabel?: string;
  discountLabel?: string;
  originalPriceLabel?: string;
  ratingLabel?: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

export function ProductCard({
  badgeLabel,
  discountLabel,
  imageUrl,
  name,
  onPress,
  originalPriceLabel,
  priceLabel,
  ratingLabel,
  style,
}: ProductCardProps) {
  const { colors, spacing } = useAppTheme();

  return (
    <Card
      accessibilityLabel={`Buka detail ${name}`}
      elevated
      onPress={onPress}
      style={[styles.card, style]}
    >
      <View style={styles.imageWrap}>
        <RemoteImage
          accessibilityLabel={`Foto ${name}`}
          contentFit="cover"
          fallbackLabel="Foto produk belum tersedia"
          style={styles.image}
          uri={imageUrl}
        />
        {badgeLabel ? (
          <View style={styles.badgePosition}>
            <Badge label={badgeLabel} tone="primary" />
          </View>
        ) : null}
        {discountLabel ? (
          <View style={[styles.discount, { backgroundColor: colors.danger }]}>
            <AppText style={{ color: colors.onDanger }} variant="caption">
              {discountLabel}
            </AppText>
          </View>
        ) : null}
      </View>
      <View style={{ gap: spacing[1], paddingHorizontal: spacing[2], paddingBottom: spacing[3], paddingTop: spacing[2] }}>
        <AppText numberOfLines={2} style={{ fontSize: 12, lineHeight: 16 }} variant="label">
          {name}
        </AppText>
        {ratingLabel ? (
          <View style={styles.ratingRow}>
            <Star
              color={colors.warning}
              fill={colors.warning}
              size={12}
            />
            <AppText tone="muted" variant="caption">
              {ratingLabel}
            </AppText>
          </View>
        ) : null}
        <AppText style={{ color: colors.accent }} variant="label">
          {priceLabel}
        </AppText>
        {originalPriceLabel ? (
          <AppText style={styles.originalPrice} tone="muted" variant="caption">
            {originalPriceLabel}
          </AppText>
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    minWidth: 150,
    maxWidth: 240,
    flexBasis: 150,
    flexGrow: 1,
    padding: 0,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    aspectRatio: 1,
  },
  imageWrap: {
    position: 'relative',
    width: '100%',
    aspectRatio: 1,
    overflow: 'hidden',
  },
  badgePosition: {
    position: 'absolute',
    top: 6,
    left: 6,
  },
  discount: {
    position: 'absolute',
    top: 6,
    right: 6,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  originalPrice: {
    textDecorationLine: 'line-through',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
});
