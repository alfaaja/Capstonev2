import type { PublicEnv } from '../lib/env';
import { getSupabaseClient } from '../lib/supabaseClient';
import { createMockServices } from './mock';
import { SupabaseAuthService, SupabaseProductRepository } from './supabase';
import { NativeAnalyticsService, NativeCrashReporter, NativePushNotificationService } from './native';
import type { AppServices } from './types';

export type BackendMode = 'mock' | 'supabase';
export type RuntimeServices = { mode: BackendMode; services: AppServices };

export function createRuntimeServices(env: PublicEnv): RuntimeServices {
  const fallback = createMockServices();
  const nativeServices = {
    analytics: new NativeAnalyticsService(),
    crashReporter: new NativeCrashReporter(),
    pushNotifications: new NativePushNotificationService(),
  };
  if (env.enableMocks || !env.supabaseUrl || !env.supabasePublishableKey) {
    return { mode: 'mock', services: { ...fallback, ...nativeServices } };
  }

  const client = getSupabaseClient(env);
  return {
    mode: 'supabase',
    services: {
      ...fallback,
      auth: new SupabaseAuthService(client),
      products: new SupabaseProductRepository(client),
      ...nativeServices,
    },
  };
}
