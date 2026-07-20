export interface AnalyticsService {
  logScreen(name: string): Promise<void>;
  logEvent(
    name: string,
    params?: Record<string, string | number | boolean>,
  ): Promise<void>;
}

export interface CrashReporter {
  recordError(error: Error, context?: Record<string, string>): Promise<void>;
  setUserId(userId: string | null): Promise<void>;
}

export type PushNotificationData = Record<string, unknown>;

export type PushNotificationResponseListener = (data: PushNotificationData) => void;

export interface PushNotificationService {
  configure(): Promise<void>;
  registerForPushToken(): Promise<string | null>;
  addResponseListener(listener: PushNotificationResponseListener): () => void;
}
