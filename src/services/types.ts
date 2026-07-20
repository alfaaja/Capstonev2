import type {
  AddressRepository,
  AnalyticsService,
  AuthService,
  CartPersistence,
  ChatRepository,
  CrashReporter,
  NotificationService,
  OrderRepository,
  ProductRepository,
  ProfileRepository,
  PushNotificationService,
  StoreRepository,
} from './contracts';

export type AppServices = {
  auth: AuthService;
  profile: ProfileRepository;
  products: ProductRepository;
  cart: CartPersistence;
  orders: OrderRepository;
  addresses: AddressRepository;
  chat: ChatRepository;
  notifications: NotificationService;
  store: StoreRepository;
  analytics: AnalyticsService;
  crashReporter: CrashReporter;
  pushNotifications: PushNotificationService;
};
