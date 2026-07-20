import type { LucideIcon } from 'lucide-react-native';
import { Bell, MessageCircle, ShoppingCart } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText, IconButton } from '../../components/ui';
import { useAppTheme } from '../../theme/useAppTheme';

type HeaderActionProps = {
  icon: LucideIcon;
  label: string;
  count?: number;
  onPress: () => void;
};

function HeaderAction({ count, icon, label, onPress }: HeaderActionProps) {
  const { colors, radii } = useAppTheme();
  const accessibilityLabel = count ? `${label}, ${count} baru` : label;

  return (
    <View>
      <IconButton
        accessibilityLabel={accessibilityLabel}
        icon={icon}
        onPress={onPress}
        tone="brand"
      />
      {count ? (
        <View
          style={[
            styles.badge,
            { backgroundColor: colors.danger, borderRadius: radii.pill },
          ]}
        >
          <AppText style={{ color: colors.onDanger }} variant="caption">
            {count}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

type HeaderActionsProps = {
  onCart: () => void;
  onChat: () => void;
  onNotifications: () => void;
  cartCount?: number;
  notificationCount?: number;
};

export function HeaderActions({
  onCart,
  onChat,
  onNotifications,
  cartCount = 0,
  notificationCount = 0,
}: HeaderActionsProps) {
  return (
    <View style={styles.row}>
      <HeaderAction icon={ShoppingCart} label="Buka keranjang" onPress={onCart} count={cartCount} />
      <HeaderAction icon={MessageCircle} label="Buka percakapan" onPress={onChat} />
      <HeaderAction
        count={notificationCount}
        icon={Bell}
        label="Buka notifikasi"
        onPress={onNotifications}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    position: 'absolute',
    top: 2,
    right: 1,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
