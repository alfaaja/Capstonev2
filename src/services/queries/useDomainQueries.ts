import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import type {
  CreateOrderInput,
  AddressInput,
  OrderStatusUpdate,
  PaymentProofInput,
  ProductFilters,
  SendMessageInput,
  Profile,
} from '../../domain';
import { queryClient } from '../../lib/queryClient';
import { createMockServices } from '../mock';
import type { MockAdapterOptions } from '../mock';
import { queryKeys } from '../queryKeys';
import { useServices } from '../ServiceProvider';

const scenarioOf = (options?: MockAdapterOptions) => options?.scenario;
const useQueryServices = (options: MockAdapterOptions) => {
  const runtime = useServices();
  return options.scenario || options.delayMs !== undefined ? createMockServices(options) : runtime;
};

export function useProfileQuery(options: MockAdapterOptions = {}) {
  const services = useQueryServices(options);
  return useQuery({
    queryKey: queryKeys.profile.mine(scenarioOf(options)),
    queryFn: () => services.profile.getMine(),
  });
}

export function useAdminUsersQuery(options: MockAdapterOptions = {}) {
  const services = useQueryServices(options);
  return useQuery({
    queryKey: queryKeys.profile.all(scenarioOf(options)),
    queryFn: () => services.profile.listAll(),
  });
}

export function useProductsQuery(filters: ProductFilters = {}, options: MockAdapterOptions = {}) {
  const services = useQueryServices(options);
  return useQuery({
    queryKey: queryKeys.products.list(filters, scenarioOf(options)),
    queryFn: () => services.products.list(filters),
  });
}

export function useProductQuery(id: string | undefined, options: MockAdapterOptions = {}) {
  const services = useQueryServices(options);
  return useQuery({
    queryKey: queryKeys.products.detail(id ?? 'unknown', scenarioOf(options)),
    queryFn: () => services.products.getById(id ?? ''),
    enabled: Boolean(id),
  });
}

export function useOrdersQuery(options: MockAdapterOptions = {}) {
  const services = useQueryServices(options);
  return useQuery({
    queryKey: queryKeys.orders.mine(scenarioOf(options)),
    queryFn: () => services.orders.listMine(),
  });
}

export function useAdminOrdersQuery(options: MockAdapterOptions = {}) {
  const services = useQueryServices(options);
  return useQuery({
    queryKey: queryKeys.orders.all(scenarioOf(options)),
    queryFn: () => services.orders.listAll(),
  });
}

export function useOrderQuery(id: string | undefined, options: MockAdapterOptions = {}) {
  const services = useQueryServices(options);
  return useQuery({
    queryKey: queryKeys.orders.detail(id ?? 'unknown', scenarioOf(options)),
    queryFn: () => services.orders.getById(id ?? ''),
    enabled: Boolean(id),
  });
}

export function useAddressesQuery(options: MockAdapterOptions = {}) {
  const services = useQueryServices(options);
  return useQuery({
    queryKey: queryKeys.addresses.mine(scenarioOf(options)),
    queryFn: () => services.addresses.listMine(),
  });
}

export function useStoreQuery(options: MockAdapterOptions = {}) {
  const services = useQueryServices(options);
  return useQuery({
    queryKey: queryKeys.store.info(scenarioOf(options)),
    queryFn: () => services.store.getInfo(),
  });
}

export function useConversationsQuery(options: MockAdapterOptions = {}) {
  const services = useQueryServices(options);
  return useQuery({
    queryKey: queryKeys.conversations.all(scenarioOf(options)),
    queryFn: () => services.chat.listConversations(),
  });
}

export function useMessagesQuery(conversationId: string | undefined, options: MockAdapterOptions = {}) {
  const services = useQueryServices(options);
  return useQuery({
    queryKey: queryKeys.conversations.messages(conversationId ?? 'unknown', scenarioOf(options)),
    queryFn: () => services.chat.listMessages(conversationId ?? ''),
    enabled: Boolean(conversationId),
  });
}

export function useNotificationsQuery(options: MockAdapterOptions = {}) {
  const services = useQueryServices(options);
  return useQuery({
    queryKey: queryKeys.notifications.mine(scenarioOf(options)),
    queryFn: () => services.notifications.listMine(),
  });
}

export function useCreateOrderMutation(options: MockAdapterOptions = {}) {
  const services = useQueryServices(options);
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateOrderInput) => services.orders.create(input),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['orders'] });
    },
  });
}

export function useSubmitPaymentProofMutation(options: MockAdapterOptions = {}) {
  const services = useQueryServices(options);
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (input: PaymentProofInput) => {
      const orders = services.orders;
      await orders.uploadPaymentProof(input);
      return orders.updateStatus(input.orderId, { status: 'awaiting_verification' });
    },
    onSuccess: async (order) => {
      await Promise.all([
        client.invalidateQueries({ queryKey: ['orders'] }),
        client.invalidateQueries({ queryKey: ['orders', 'detail', order.id] }),
      ]);
    },
  });
}

export function useUpdateOrderStatusMutation(options: MockAdapterOptions = {}) {
  const services = useQueryServices(options);
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: OrderStatusUpdate }) => services.orders.updateStatus(id, input),
    onSuccess: async (order) => {
      await Promise.all([
        client.invalidateQueries({ queryKey: ['orders'] }),
        client.invalidateQueries({ queryKey: ['orders', 'detail', order.id] }),
      ]);
    },
  });
}

export function useSendMessageMutation(options: MockAdapterOptions = {}) {
  const services = useQueryServices(options);
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: SendMessageInput) => services.chat.sendMessage(input),
    onSuccess: async (_message, input) => {
      await client.invalidateQueries({ queryKey: ['conversations', 'messages', input.conversationId] });
    },
  });
}

export function useUpdateProfileMutation(options: MockAdapterOptions = {}) {
  const services = useQueryServices(options);
  const client = useQueryClient();
  return useMutation({
    mutationFn: (patch: Partial<Pick<Profile, 'name' | 'phone' | 'avatarUrl'>>) => services.profile.updateMine(patch),
    onSuccess: async () => { await client.invalidateQueries({ queryKey: ['profile'] }); },
  });
}

export function useSaveAddressMutation(options: MockAdapterOptions = {}) {
  const services = useQueryServices(options);
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: AddressInput }) => id ? services.addresses.update(id, input) : services.addresses.create(input),
    onSuccess: async () => { await client.invalidateQueries({ queryKey: ['addresses'] }); },
  });
}

export function useRemoveAddressMutation(options: MockAdapterOptions = {}) {
  const services = useQueryServices(options);
  const client = useQueryClient();
  return useMutation({ mutationFn: (id: string) => services.addresses.remove(id), onSuccess: async () => { await client.invalidateQueries({ queryKey: ['addresses'] }); } });
}

export function useSetDefaultAddressMutation(options: MockAdapterOptions = {}) {
  const services = useQueryServices(options);
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => services.addresses.setDefault(id),
    onSuccess: async () => { await client.invalidateQueries({ queryKey: ['addresses'] }); },
  });
}

export function useMarkNotificationReadMutation(options: MockAdapterOptions = {}) {
  const services = useQueryServices(options);
  const client = useQueryClient();
  return useMutation({ mutationFn: (id: string) => services.notifications.markAsRead(id), onSuccess: async () => { await client.invalidateQueries({ queryKey: ['notifications'] }); } });
}

export { queryClient };
