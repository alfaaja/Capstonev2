import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Products: undefined;
  AboutStore: undefined;
  Account: undefined;
};

export type CustomerStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  Auth: NavigatorScreenParams<AuthStackParamList> | undefined;
  ProductDetail: { productId: string };
  OrderForm: { productId: string };
  Cart: undefined;
  Checkout: undefined;
  Payment: { orderId: string };
  Orders: undefined;
  OrderDetail: { orderId: string };
  Tracking: { orderId: string };
  Chat: { conversationId?: string } | undefined;
  Notifications: undefined;
  EditProfile: undefined;
  ChangePassword: undefined;
  Addresses: undefined;
  AddressForm: { addressId?: string } | undefined;
  Settings: undefined;
};

export type AdminStackParamList = {
  AdminDashboard: undefined;
  AdminOrders: undefined;
  AdminOrderDetail: { orderId: string };
  AdminProducts: undefined;
  AdminProductForm: { productId?: string } | undefined;
  AdminUsers: undefined;
  AdminStoreSettings: undefined;
  AdminConversations: undefined;
  AdminChat: { conversationId: string };
};

export type RootStackParamList = {
  Bootstrap: undefined;
  Auth: NavigatorScreenParams<AuthStackParamList> | undefined;
  Customer: NavigatorScreenParams<CustomerStackParamList> | undefined;
  Admin: NavigatorScreenParams<AdminStackParamList> | undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList {
      Bootstrap: undefined;
      Auth: NavigatorScreenParams<AuthStackParamList> | undefined;
      Customer: NavigatorScreenParams<CustomerStackParamList> | undefined;
      Admin: NavigatorScreenParams<AdminStackParamList> | undefined;
    }
  }
}
