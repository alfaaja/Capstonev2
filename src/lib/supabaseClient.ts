import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, processLock, type SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';
import 'react-native-url-polyfill/auto';

import type { PublicEnv } from './env';

let client: SupabaseClient | undefined;
let autoRefreshConfigured = false;

export function getSupabaseClient(env: PublicEnv): SupabaseClient {
  if (!env.supabaseUrl || !env.supabasePublishableKey) {
    throw new Error('Supabase client memerlukan Project URL dan publishable key.');
  }

  client ??= createClient(env.supabaseUrl, env.supabasePublishableKey, {
    auth: {
      ...(Platform.OS !== 'web' ? { storage: AsyncStorage } : {}),
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
      lock: processLock,
    },
  });

  if (!autoRefreshConfigured && Platform.OS !== 'web') {
    autoRefreshConfigured = true;
    AppState.addEventListener('change', (state) => {
      if (state === 'active') client?.auth.startAutoRefresh();
      else client?.auth.stopAutoRefresh();
    });
  }

  return client;
}
