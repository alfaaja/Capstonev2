import Constants from 'expo-constants';
import * as Device from 'expo-device';
import { isRunningInExpoGo } from 'expo';
import type { EventSubscription } from 'expo-modules-core';

import { logger } from '../../lib/logger';
import type {
  PushNotificationData,
  PushNotificationResponseListener,
  PushNotificationService,
} from '../contracts/platform';

const projectId = Constants.easConfig?.projectId ?? Constants.expoConfig?.extra?.eas?.projectId;
type ExpoNotifications = typeof import('expo-notifications');
type NotificationResponse = import('expo-notifications').NotificationResponse;

let notificationsModule: Promise<ExpoNotifications> | undefined;

async function loadNotifications(): Promise<ExpoNotifications | null> {
  if (isRunningInExpoGo()) return null;
  notificationsModule ??= import('expo-notifications');
  return notificationsModule;
}

function responseData(response: NotificationResponse): PushNotificationData {
  const data = response.notification.request.content.data;
  return data && typeof data === 'object' ? (data as PushNotificationData) : {};
}

/**
 * Expo Notifications is deliberately isolated here. All native failures are
 * converted to a no-op result so Expo Go and mock mode can still boot.
 */
export class NativePushNotificationService implements PushNotificationService {
  public async configure(): Promise<void> {
    try {
      const Notifications = await loadNotifications();
      if (!Notifications) return;

      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowBanner: true,
          shouldShowList: true,
          shouldPlaySound: false,
          shouldSetBadge: false,
        }),
      });

      if (Device.osName === 'Android' || Device.platformApiLevel) {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'Notifikasi JA Bordir',
          importance: Notifications.AndroidImportance.DEFAULT,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#F97316',
        });
      }
    } catch (error) {
      logger.warn('Notification native API tidak tersedia pada runtime ini.', { error });
    }
  }

  public async registerForPushToken(): Promise<string | null> {
    try {
      const Notifications = await loadNotifications();
      if (!Notifications || !Device.isDevice || !projectId) {
        logger.info('Push token belum diregistrasikan: membutuhkan development build/device dan EAS projectId.');
        return null;
      }

      const current = await Notifications.getPermissionsAsync();
      const permission = current.granted ? current : await Notifications.requestPermissionsAsync();
      if (!permission.granted) {
        logger.info('Izin notifikasi tidak diberikan.');
        return null;
      }

      const token = await Notifications.getExpoPushTokenAsync({ projectId });
      return token.data;
    } catch (error) {
      logger.warn('Push token tidak dapat diperoleh; fallback tetap aktif.', { error });
      return null;
    }
  }

  public addResponseListener(listener: PushNotificationResponseListener): () => void {
    let subscription: EventSubscription | undefined;
    let disposed = false;

    void loadNotifications()
      .then((Notifications) => {
        if (!Notifications || disposed) return;
        subscription = Notifications.addNotificationResponseReceivedListener((response) => listener(responseData(response)));
      })
      .catch((error: unknown) => logger.warn('Listener notification tidak tersedia pada runtime ini.', { error }));

    return () => {
      disposed = true;
      subscription?.remove();
    };
  }
}
