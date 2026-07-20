import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { AdminDashboardScreen } from '../features/admin/screens/AdminDashboardScreen';
import { AdminOrderDetailScreen, AdminOrdersScreen } from '../features/admin/screens/AdminOrderScreens';
import {
  AdminChatScreen,
  AdminConversationsScreen,
  AdminProductFormScreen,
  AdminProductsScreen,
  AdminStoreSettingsScreen,
  AdminUsersScreen,
} from '../features/admin/screens/AdminManagementScreens';
import { fontFamilies } from '../theme/tokens';
import { useAppTheme } from '../theme/useAppTheme';
import type { AdminStackParamList } from './types';

const AdminStack = createNativeStackNavigator<AdminStackParamList>();

export function AdminStackNavigator() {
  const { colors } = useAppTheme();

  return (
    <AdminStack.Navigator
      initialRouteName="AdminDashboard"
      screenOptions={{
        headerStyle: { backgroundColor: colors.brandSurface },
        headerTintColor: colors.onBrand,
        headerTitleStyle: { fontFamily: fontFamilies.semibold },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <AdminStack.Screen component={AdminDashboardScreen} name="AdminDashboard" options={{ title: 'Dashboard admin' }} />
      <AdminStack.Screen component={AdminOrdersScreen} name="AdminOrders" options={{ title: 'Admin · Pesanan' }} />
      <AdminStack.Screen component={AdminOrderDetailScreen} name="AdminOrderDetail" options={{ title: 'Admin · Detail pesanan' }} />
      <AdminStack.Screen component={AdminProductsScreen} name="AdminProducts" options={{ title: 'Admin · Produk' }} />
      <AdminStack.Screen component={AdminProductFormScreen} name="AdminProductForm" options={{ title: 'Admin · Form produk' }} />
      <AdminStack.Screen component={AdminUsersScreen} name="AdminUsers" options={{ title: 'Admin · Pengguna' }} />
      <AdminStack.Screen component={AdminStoreSettingsScreen} name="AdminStoreSettings" options={{ title: 'Admin · Pengaturan toko' }} />
      <AdminStack.Screen component={AdminConversationsScreen} name="AdminConversations" options={{ title: 'Admin · Percakapan' }} />
      <AdminStack.Screen component={AdminChatScreen} name="AdminChat" options={{ title: 'Admin · Chat' }} />
    </AdminStack.Navigator>
  );
}
