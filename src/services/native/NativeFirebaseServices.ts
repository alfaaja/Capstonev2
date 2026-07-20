import Constants from 'expo-constants';
import { isRunningInExpoGo } from 'expo';

import { logger } from '../../lib/logger';
import type { AnalyticsService, CrashReporter } from '../contracts/platform';

type AnalyticsInstance = {
  logScreenView(input: { screen_name: string; screen_class?: string }): Promise<void>;
  logEvent(name: string, params?: Record<string, string | number | boolean>): Promise<void>;
};
type CrashlyticsInstance = {
  recordError(error: Error): Promise<void>;
  setUserId(userId: string): Promise<void>;
  log(message: string): void;
};

let analyticsInstance: AnalyticsInstance | null | undefined;
let crashlyticsInstance: CrashlyticsInstance | null | undefined;

function canUseNativeFirebase(): boolean {
  return !isRunningInExpoGo() && Constants.expoConfig?.extra?.firebaseNativeConfigured === true;
}

async function getAnalytics(): Promise<AnalyticsInstance | null> {
  if (analyticsInstance !== undefined) return analyticsInstance;
  if (!canUseNativeFirebase()) {
    analyticsInstance = null;
    return analyticsInstance;
  }
  try {
    const module = await import('@react-native-firebase/analytics');
    analyticsInstance = module.default() as unknown as AnalyticsInstance;
  } catch (error) {
    analyticsInstance = null;
    logger.warn('Firebase Analytics tidak tersedia; menggunakan no-op adapter.', { error });
  }
  return analyticsInstance;
}

async function getCrashlytics(): Promise<CrashlyticsInstance | null> {
  if (crashlyticsInstance !== undefined) return crashlyticsInstance;
  if (!canUseNativeFirebase()) {
    crashlyticsInstance = null;
    return crashlyticsInstance;
  }
  try {
    const module = await import('@react-native-firebase/crashlytics');
    crashlyticsInstance = module.default() as unknown as CrashlyticsInstance;
  } catch (error) {
    crashlyticsInstance = null;
    logger.warn('Firebase Crashlytics tidak tersedia; menggunakan no-op adapter.', { error });
  }
  return crashlyticsInstance;
}

export class NativeAnalyticsService implements AnalyticsService {
  public async logScreen(name: string): Promise<void> {
    const analytics = await getAnalytics();
    if (analytics) await analytics.logScreenView({ screen_name: name, screen_class: name });
  }

  public async logEvent(name: string, params?: Record<string, string | number | boolean>): Promise<void> {
    const analytics = await getAnalytics();
    if (analytics) await analytics.logEvent(name, params);
  }
}

export class NativeCrashReporter implements CrashReporter {
  public async recordError(error: Error, context?: Record<string, string>): Promise<void> {
    const crashlytics = await getCrashlytics();
    if (!crashlytics) return;
    Object.entries(context ?? {}).forEach(([key, value]) => crashlytics.log(`${key}=${value}`));
    await crashlytics.recordError(error);
  }

  public async setUserId(userId: string | null): Promise<void> {
    const crashlytics = await getCrashlytics();
    if (crashlytics && userId) await crashlytics.setUserId(userId);
  }
}
