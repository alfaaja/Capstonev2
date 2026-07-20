import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { ProductDetailScreen } from '../features/customer/screens/catalog/ProductScreens';
import {
  AddressFormScreen,
  AddressesScreen,
  ChangePasswordScreen,
  ChatScreen,
  EditProfileScreen,
  NotificationsScreen,
  SettingsScreen,
} from '../features/customer/screens/AccountScreens';
import {
  CartScreen,
  CheckoutScreen,
  OrderDetailScreen,
  OrderFormScreen,
  OrdersScreen,
  PaymentScreen,
  TrackingScreen,
} from '../features/customer/screens/CommerceScreens';
import { fontFamilies } from '../theme/tokens';
import { useAppTheme } from '../theme/useAppTheme';
import { MainTabNavigator } from './MainTabNavigator';
import { AuthNavigator } from './AuthNavigator';
import type { CustomerStackParamList } from './types';

const CustomerStack = createNativeStackNavigator<CustomerStackParamList>();

export function CustomerStackNavigator() {
  const { colors } = useAppTheme();

  return (
    <CustomerStack.Navigator
      initialRouteName="MainTabs"
      screenOptions={{
        headerStyle: { backgroundColor: colors.brandSurface },
        headerTintColor: colors.onBrand,
        headerTitleStyle: { fontFamily: fontFamilies.semibold },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <CustomerStack.Screen
        component={MainTabNavigator}
        name="MainTabs"
        options={{ headerShown: false }}
      />
      <CustomerStack.Screen
        component={AuthNavigator}
        name="Auth"
        options={{ headerShown: false, presentation: 'modal' }}
      />
      <CustomerStack.Screen component={ProductDetailScreen} name="ProductDetail" options={{ title: 'Detail produk' }} />
      <CustomerStack.Screen component={OrderFormScreen} name="OrderForm" options={{ title: 'Form pesanan' }} />
      <CustomerStack.Screen component={CartScreen} name="Cart" options={{ title: 'Keranjang' }} />
      <CustomerStack.Screen component={CheckoutScreen} name="Checkout" options={{ title: 'Checkout' }} />
      <CustomerStack.Screen component={PaymentScreen} name="Payment" options={{ title: 'Pembayaran' }} />
      <CustomerStack.Screen component={OrdersScreen} name="Orders" options={{ title: 'Pesanan' }} />
      <CustomerStack.Screen component={OrderDetailScreen} name="OrderDetail" options={{ title: 'Detail pesanan' }} />
      <CustomerStack.Screen component={TrackingScreen} name="Tracking" options={{ title: 'Lacak pesanan' }} />
      <CustomerStack.Screen component={ChatScreen} name="Chat" options={{ title: 'Percakapan' }} />
      <CustomerStack.Screen component={NotificationsScreen} name="Notifications" options={{ title: 'Notifikasi' }} />
      <CustomerStack.Screen component={EditProfileScreen} name="EditProfile" options={{ title: 'Edit profil' }} />
      <CustomerStack.Screen component={ChangePasswordScreen} name="ChangePassword" options={{ title: 'Ubah kata sandi' }} />
      <CustomerStack.Screen component={AddressesScreen} name="Addresses" options={{ title: 'Alamat' }} />
      <CustomerStack.Screen component={AddressFormScreen} name="AddressForm" options={{ title: 'Form alamat' }} />
      <CustomerStack.Screen component={SettingsScreen} name="Settings" options={{ title: 'Pengaturan' }} />
    </CustomerStack.Navigator>
  );
}
