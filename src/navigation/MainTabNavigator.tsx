import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image } from 'expo-image';
import { House, ShoppingBag, Store, UserRound, type LucideIcon } from 'lucide-react-native';

import {
  AboutStoreScreen,
  AccountScreen,
  HomeScreen,
} from '../features/customer/screens/CustomerScreens';
import { ProductsScreen } from '../features/customer/screens/catalog/ProductScreens';
import { fontFamilies } from '../theme/tokens';
import { useAppTheme } from '../theme/useAppTheme';
import { HeaderActions } from './components/HeaderActions';
import { useSession } from '../features/auth/session/SessionProvider';
import { selectCartCount, useCartStore } from '../store/cartStore';
import type { CustomerStackParamList, MainTabParamList } from './types';

const MainTabs = createBottomTabNavigator<MainTabParamList>();
const brandLogo = require('../../assets/images/ja-bordir-logo.jpg');

const tabIcons: Record<keyof MainTabParamList, LucideIcon> = {
  Home: House,
  Products: ShoppingBag,
  AboutStore: Store,
  Account: UserRound,
};

type MainTabNavigatorProps = NativeStackScreenProps<
  CustomerStackParamList,
  'MainTabs'
>;

export function MainTabNavigator({ navigation }: MainTabNavigatorProps) {
  const { colors, iconSizes } = useAppTheme();
  const { state } = useSession();
  const cartCount = useCartStore(selectCartCount);
  const navigateToProtected = (screen: 'Chat' | 'Notifications') => {
    if (state.status === 'authenticated') {
      navigation.navigate(screen);
      return;
    }
    navigation.navigate('Auth');
  };
  const navigateToCart = () => {
    if (state.status === 'authenticated') {
      navigation.navigate('Cart');
      return;
    }
    navigation.navigate('Auth');
  };

  return (
    <MainTabs.Navigator
      backBehavior="history"
      screenOptions={({ route }) => {
        const Icon = tabIcons[route.name];

        return {
          headerStyle: { backgroundColor: colors.brandSurface },
          headerTintColor: colors.onBrand,
          headerTitle: () => <Image accessibilityLabel="JA Bordir" contentFit="cover" source={brandLogo} style={{ borderRadius: 8, height: 36, width: 36 }} />,
          headerTitleAlign: 'left',
          headerTitleStyle: { fontFamily: fontFamilies.semibold },
          headerRight: () => (
            <HeaderActions
              cartCount={cartCount}
              onCart={navigateToCart}
              onChat={() => navigateToProtected('Chat')}
              onNotifications={() => navigateToProtected('Notifications')}
            />
          ),
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarLabelStyle: {
            fontFamily: fontFamilies.semibold,
            fontSize: 11,
          },
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
          },
          tabBarIcon: ({ color }) => (
            <Icon color={color} size={iconSizes.md} strokeWidth={2} />
          ),
        };
      }}
    >
      <MainTabs.Screen
        component={HomeScreen}
        name="Home"
        options={{
          title: 'Beranda',
          tabBarLabel: 'Beranda',
        }}
      />
      <MainTabs.Screen
        component={ProductsScreen}
        name="Products"
        options={{ title: 'Produk', tabBarLabel: 'Produk' }}
      />
      <MainTabs.Screen
        component={AboutStoreScreen}
        name="AboutStore"
        options={{ title: 'Tentang Toko', tabBarLabel: 'Toko' }}
      />
      <MainTabs.Screen
        component={AccountScreen}
        name="Account"
        options={{ title: 'Akun', tabBarLabel: 'Akun' }}
      />
    </MainTabs.Navigator>
  );
}
