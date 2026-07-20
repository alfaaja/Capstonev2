import type { ProductFilters } from '../domain';
import type { MockScenario } from './mock';

export const queryKeys = {
  variant: (scenario: MockScenario = 'success') => ({ scenario }),
  profile: {
    mine: (scenario?: MockScenario) => ['profile', 'mine', queryKeys.variant(scenario)] as const,
    all: (scenario?: MockScenario) => ['profile', 'all', queryKeys.variant(scenario)] as const,
  },
  products: {
    all: ['products'] as const,
    list: (filters: ProductFilters = {}, scenario?: MockScenario) => ['products', 'list', filters, queryKeys.variant(scenario)] as const,
    detail: (id: string, scenario?: MockScenario) => ['products', 'detail', id, queryKeys.variant(scenario)] as const,
  },
  orders: {
    mine: (scenario?: MockScenario) => ['orders', 'mine', queryKeys.variant(scenario)] as const,
    all: (scenario?: MockScenario) => ['orders', 'all', queryKeys.variant(scenario)] as const,
    detail: (id: string, scenario?: MockScenario) => ['orders', 'detail', id, queryKeys.variant(scenario)] as const,
  },
  addresses: {
    mine: (scenario?: MockScenario) => ['addresses', 'mine', queryKeys.variant(scenario)] as const,
  },
  store: {
    info: (scenario?: MockScenario) => ['store', 'info', queryKeys.variant(scenario)] as const,
  },
  conversations: {
    all: (scenario?: MockScenario) => ['conversations', 'all', queryKeys.variant(scenario)] as const,
    messages: (conversationId: string, scenario?: MockScenario) => ['conversations', 'messages', conversationId, queryKeys.variant(scenario)] as const,
  },
  notifications: {
    mine: (scenario?: MockScenario) => ['notifications', 'mine', queryKeys.variant(scenario)] as const,
  },
} as const;
