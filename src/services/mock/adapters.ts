import type {
  Address,
  AddressInput,
  AuthSession,
  CartLine,
  Conversation,
  CreateOrderInput,
  LocalUpload,
  Message,
  Notification,
  Order,
  OrderStatusUpdate,
  PaymentProofInput,
  Product,
  ProductFilters,
  Profile,
  SendMessageInput,
  SignInInput,
  SignUpInput,
  StoreInfo,
  UploadedFile,
} from '../../domain';
import { AppError } from '../../domain';
import type { AddressRepository } from '../contracts/addresses';
import type { ChatRepository } from '../contracts/chat';
import type { AuthService as AuthContract } from '../contracts/auth';
import type { CartPersistence as CartContract } from '../contracts/cart';
import type { NotificationService as NotificationContract } from '../contracts/notifications';
import type { OrderRepository as OrderContract } from '../contracts/orders';
import type { ProductRepository as ProductContract } from '../contracts/products';
import type { ProfilePatch, ProfileRepository as ProfileContract } from '../contracts/profile';
import type { StoreRepository as StoreContract } from '../contracts/store';
import type { AnalyticsService, CrashReporter, PushNotificationService } from '../contracts/platform';
import type { MockAdapterOptions } from './types';
import type { AppServices } from '../types';
import {
  mockAddresses,
  mockConversations,
  mockMessages,
  mockNotifications,
  mockOrders,
  mockProducts,
  mockProfile,
  mockProfiles,
  mockStoreInfo,
} from './fixtures';
import { cloneFixture, simulate, simulateAction } from './utils';

type AdapterOptions = MockAdapterOptions;

const rejectNotFound = (message: string, options: AdapterOptions): Promise<never> =>
  new Promise((_, reject) => setTimeout(() => reject(new AppError('NOT_FOUND', message)), options.delayMs ?? 120));

export class MockAuthService implements AuthContract {
  private session: AuthSession | null = null;

  public constructor(private readonly options: AdapterOptions = {}) {}

  public getSession(): Promise<AuthSession | null> {
    return simulate(this.session, null, this.options);
  }

  public signIn(_input: SignInInput): Promise<AuthSession> {
    const session: AuthSession = { userId: 'user1', role: 'customer', accessToken: 'mock-token' };
    this.session = session;
    return simulate(session, session, this.options);
  }

  public signUp(input: SignUpInput): Promise<AuthSession> {
    const session: AuthSession = { userId: `mock-${input.email}`, role: 'customer', accessToken: 'mock-token' };
    this.session = session;
    return simulate(session, session, this.options);
  }

  public signOut(): Promise<void> {
    this.session = null;
    return simulateAction(this.options);
  }

  public subscribe(_listener: (session: AuthSession | null) => void): () => void {
    return () => undefined;
  }
}

export class MockProfileRepository implements ProfileContract {
  private profile = cloneFixture(mockProfile);
  private profiles = cloneFixture(mockProfiles);

  public constructor(private readonly options: AdapterOptions = {}) {}

  public getMine(): Promise<Profile> {
    return simulate(this.profile, this.profile, this.options);
  }

  public listAll(): Promise<Profile[]> {
    return simulate(this.profiles, [], this.options);
  }

  public updateMine(patch: ProfilePatch): Promise<Profile> {
    this.profile = { ...this.profile, ...patch };
    this.profiles = this.profiles.map((profile) => profile.id === this.profile.id ? this.profile : profile);
    return simulate(this.profile, this.profile, this.options);
  }
}

export class MockProductRepository implements ProductContract {
  public constructor(private readonly options: AdapterOptions = {}) {}

  public list(filters: ProductFilters = {}): Promise<Product[]> {
    const query = filters.query?.trim().toLowerCase();
    const products = mockProducts.filter((product) => {
      if (filters.category && product.category !== filters.category) return false;
      if (filters.bestSellerOnly && !product.isBestSeller) return false;
      if (filters.newOnly && !product.isNew) return false;
      return !query || product.name.toLowerCase().includes(query) || product.description.toLowerCase().includes(query);
    });
    return simulate(products, [], this.options);
  }

  public getById(id: string): Promise<Product> {
    const product = mockProducts.find((item) => item.id === id);
    if (!product || this.options.scenario === 'empty') {
      return rejectNotFound('Produk tidak ditemukan.', this.options);
    }
    return simulate(product, product, this.options);
  }
}

export class MockCartPersistence implements CartContract {
  private lines: CartLine[] = [];

  public constructor(private readonly options: AdapterOptions = {}) {}

  public load(): Promise<CartLine[]> {
    return simulate(this.lines, [], this.options);
  }

  public save(lines: CartLine[]): Promise<void> {
    this.lines = cloneFixture(lines);
    return simulateAction(this.options);
  }

  public clear(): Promise<void> {
    this.lines = [];
    return simulateAction(this.options);
  }
}

const findOrder = (orders: Order[], id: string): Order | undefined => orders.find((order) => order.id === id);

export class MockOrderRepository implements OrderContract {
  private orders = cloneFixture(mockOrders);

  public constructor(private readonly options: AdapterOptions = {}) {}

  public listMine(): Promise<Order[]> {
    return simulate(this.orders, [], this.options);
  }

  public listAll(): Promise<Order[]> {
    return simulate(this.orders, [], this.options);
  }

  public getById(id: string): Promise<Order> {
    const order = findOrder(this.orders, id);
    if (!order || this.options.scenario === 'empty') {
      return rejectNotFound('Pesanan tidak ditemukan.', this.options);
    }
    return simulate(order, order, this.options);
  }

  public create(input: CreateOrderInput): Promise<Order> {
    const now = new Date().toISOString();
    const shippingMethods = {
      pickup: { id: 'pickup', name: 'Ambil Sendiri', cost: 0, estimatedDays: 'Sesuai jam operasional' },
      jne: { id: 'jne', name: 'JNE Regular', cost: 15000, estimatedDays: '2–3 hari' },
      jt: { id: 'jt', name: 'J&T Express', cost: 13000, estimatedDays: '2–3 hari' },
      sicepat: { id: 'sicepat', name: 'SiCepat', cost: 12000, estimatedDays: '1–2 hari' },
    } as const;
    const paymentMethods = {
      bni: { id: 'bni', name: 'Transfer Bank BNI', description: 'Verifikasi melalui bukti transfer' },
      qris: { id: 'qris', name: 'QRIS', description: 'Bayar melalui aplikasi pembayaran' },
      mandiri: { id: 'mandiri', name: 'Transfer Bank Mandiri', description: 'Verifikasi melalui bukti transfer' },
    } as const;
    const shippingMethod = shippingMethods[input.shippingMethodId as keyof typeof shippingMethods]
      ?? { id: input.shippingMethodId, name: input.shippingMethodId, cost: 0 };
    const paymentMethod = paymentMethods[input.paymentMethodId as keyof typeof paymentMethods]
      ?? { id: input.paymentMethodId, name: input.paymentMethodId, description: 'Mock payment' };
    const subtotal = input.items.reduce((sum, item) => sum + (item.unitPriceSnapshot ?? 0) * item.quantity, 0);
    const order: Order = {
      id: `ORD-MOCK-${this.orders.length + 1}`,
      userId: input.userId,
      items: cloneFixture(input.items),
      status: 'awaiting_payment',
      shippingMethod,
      shippingCost: shippingMethod.cost,
      paymentMethod,
      totalAmount: subtotal + shippingMethod.cost,
      createdAt: now,
      updatedAt: now,
      trackingSteps: [{ code: 'received', label: 'Pesanan Diterima', description: 'Pesanan telah diterima', done: true, completedAt: now }],
      notes: input.notes,
      addressId: input.addressId,
      customerName: mockProfile.name,
      customerPhone: mockProfile.phone,
    };
    this.orders = [order, ...this.orders];
    return simulate(order, order, this.options);
  }

  public updateStatus(id: string, input: OrderStatusUpdate): Promise<Order> {
    const order = findOrder(this.orders, id);
    if (!order) return Promise.reject(new Error('Pesanan tidak ditemukan.'));
    const updated = { ...order, ...input, updatedAt: new Date().toISOString() };
    this.orders = this.orders.map((item) => (item.id === id ? updated : item));
    return simulate(updated, updated, this.options);
  }

  public uploadDesign(file: LocalUpload): Promise<UploadedFile> {
    return simulate({ bucket: 'mock-designs', path: `designs/${file.name}`, publicUrl: file.uri }, { bucket: '', path: '' }, this.options);
  }

  public uploadPaymentProof(input: PaymentProofInput): Promise<UploadedFile> {
    const paymentProof = { bucket: 'mock-payments', path: `${input.orderId}/${input.file.name}`, publicUrl: input.file.uri };
    this.orders = this.orders.map((order) => order.id === input.orderId ? { ...order, paymentProof, updatedAt: new Date().toISOString() } : order);
    return simulate(paymentProof, { bucket: '', path: '', publicUrl: '' }, this.options);
  }
}

export class MockAddressRepository implements AddressRepository {
  private addresses = cloneFixture(mockAddresses);

  public constructor(private readonly options: AdapterOptions = {}) {}

  public listMine(): Promise<Address[]> { return simulate(this.addresses, [], this.options); }

  public create(input: AddressInput): Promise<Address> {
    const address = { ...input, id: `addr-${this.addresses.length + 1}` };
    this.addresses = [...this.addresses, address];
    return simulate(address, address, this.options);
  }

  public update(id: string, input: Partial<AddressInput>): Promise<Address> {
    const current = this.addresses.find((address) => address.id === id);
    if (!current) return Promise.reject(new Error('Alamat tidak ditemukan.'));
    const updated = { ...current, ...input };
    this.addresses = this.addresses.map((address) => (address.id === id ? updated : address));
    return simulate(updated, updated, this.options);
  }

  public remove(id: string): Promise<void> {
    this.addresses = this.addresses.filter((address) => address.id !== id);
    return simulateAction(this.options);
  }

  public setDefault(id: string): Promise<Address> {
    this.addresses = this.addresses.map((address) => ({ ...address, isDefault: address.id === id }));
    const selected = this.addresses.find((address) => address.id === id);
    if (!selected) return Promise.reject(new Error('Alamat tidak ditemukan.'));
    return simulate(selected, selected, this.options);
  }
}

export class MockChatRepository implements ChatRepository {
  private conversations = cloneFixture(mockConversations);
  private messages = cloneFixture(mockMessages);

  public constructor(private readonly options: AdapterOptions = {}) {}

  public listConversations(): Promise<Conversation[]> { return simulate(this.conversations, [], this.options); }

  public listMessages(conversationId: string): Promise<Message[]> {
    return simulate(this.messages.filter((message) => message.conversationId === conversationId), [], this.options);
  }

  public sendMessage(input: SendMessageInput): Promise<Message> {
    const message: Message = { id: `message-${this.messages.length + 1}`, conversationId: input.conversationId, senderId: 'user1', text: input.text, createdAt: new Date().toISOString(), isAdmin: false };
    this.messages = [...this.messages, message];
    return simulate(message, message, this.options);
  }
}

export class MockNotificationService implements NotificationContract {
  private notifications = cloneFixture(mockNotifications);

  public constructor(private readonly options: AdapterOptions = {}) {}

  public listMine(): Promise<Notification[]> { return simulate(this.notifications, [], this.options); }

  public markAsRead(id: string): Promise<Notification> {
    const notification = this.notifications.find((item) => item.id === id);
    if (!notification) return Promise.reject(new Error('Notifikasi tidak ditemukan.'));
    const updated = { ...notification, readAt: new Date().toISOString() };
    this.notifications = this.notifications.map((item) => (item.id === id ? updated : item));
    return simulate(updated, updated, this.options);
  }
}

export class MockStoreRepository implements StoreContract {
  public constructor(private readonly options: AdapterOptions = {}) {}
  public getInfo(): Promise<StoreInfo> { return simulate(mockStoreInfo, mockStoreInfo, this.options); }
}

export class MockAnalyticsService implements AnalyticsService {
  public logScreen(_name: string): Promise<void> { return Promise.resolve(); }
  public logEvent(_name: string, _params?: Record<string, string | number | boolean>): Promise<void> { return Promise.resolve(); }
}

export class MockCrashReporter implements CrashReporter {
  public recordError(_error: Error, _context?: Record<string, string>): Promise<void> { return Promise.resolve(); }
  public setUserId(_userId: string | null): Promise<void> { return Promise.resolve(); }
}

export class MockPushNotificationService implements PushNotificationService {
  public async configure(): Promise<void> { return Promise.resolve(); }
  public async registerForPushToken(): Promise<string | null> { return null; }
  public addResponseListener(_listener: (data: Record<string, unknown>) => void): () => void { return () => undefined; }
}

export type MockServices = AppServices;

const serviceCache = new Map<string, MockServices>();

export function createMockServices(options: MockAdapterOptions = {}): MockServices {
  const cacheKey = `${options.scenario ?? 'success'}:${options.delayMs ?? 120}`;
  const cached = serviceCache.get(cacheKey);
  if (cached) return cached;

  const services: MockServices = {
    auth: new MockAuthService(options),
    profile: new MockProfileRepository(options),
    products: new MockProductRepository(options),
    cart: new MockCartPersistence(options),
    orders: new MockOrderRepository(options),
    addresses: new MockAddressRepository(options),
    chat: new MockChatRepository(options),
    notifications: new MockNotificationService(options),
    store: new MockStoreRepository(options),
    analytics: new MockAnalyticsService(),
    crashReporter: new MockCrashReporter(),
    pushNotifications: new MockPushNotificationService(),
  };
  serviceCache.set(cacheKey, services);
  return services;
}
