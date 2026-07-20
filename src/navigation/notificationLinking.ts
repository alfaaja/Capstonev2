import { isRunningInExpoGo } from 'expo';
import { Linking as NativeLinking } from 'react-native';
import type { LinkingOptions } from '@react-navigation/native';

import { logger } from '../lib/logger';
import type { RootStackParamList } from './types';

const prefixes = ['capstonev2://'];

function dataToUrl(data: Record<string, unknown> | undefined): string | null {
  if (!data) return null;
  if (typeof data.deepLink === 'string') return data.deepLink;
  if (typeof data.url === 'string') return data.url;
  if (typeof data.orderId === 'string') return `capstonev2://orders/${encodeURIComponent(data.orderId)}`;
  if (typeof data.productId === 'string') return `capstonev2://products/${encodeURIComponent(data.productId)}`;
  return null;
}

async function getNotificationInitialUrl(): Promise<string | null> {
  if (isRunningInExpoGo()) return null;
  try {
    const Notifications = await import('expo-notifications');
    const response = await Notifications.getLastNotificationResponseAsync();
    return dataToUrl(response?.notification.request.content.data as Record<string, unknown> | undefined);
  } catch (error) {
    logger.debug('Notification initial response tidak tersedia pada runtime ini.', { error });
    return null;
  }
}

export const appLinking: LinkingOptions<RootStackParamList> = {
  prefixes,
  config: {
    screens: {
      Customer: {
        screens: {
          ProductDetail: 'products/:productId',
          OrderDetail: 'orders/:orderId',
          Tracking: 'orders/:orderId/tracking',
          Notifications: 'notifications',
        },
      },
    },
  },
  async getInitialURL() {
    const initialUrl = await NativeLinking.getInitialURL();
    return initialUrl ?? getNotificationInitialUrl();
  },
  subscribe(listener) {
    const linkingSubscription = NativeLinking.addEventListener('url', ({ url }: { url: string }) => listener(url));
    let notificationSubscription: { remove: () => void } | undefined;
    let disposed = false;
    if (!isRunningInExpoGo()) {
      void import('expo-notifications')
        .then((Notifications) => {
          if (disposed) return;
          notificationSubscription = Notifications.addNotificationResponseReceivedListener((response) => {
            const url = dataToUrl(response.notification.request.content.data as Record<string, unknown> | undefined);
            if (url) listener(url);
          });
        })
        .catch((error: unknown) => logger.debug('Notification deep link listener tidak tersedia pada runtime ini.', { error }));
    }
    return () => {
      disposed = true;
      linkingSubscription.remove();
      notificationSubscription?.remove();
    };
  },
};
