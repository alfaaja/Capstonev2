import type { Notification } from '../../domain/messaging';

export interface NotificationService {
  listMine(): Promise<Notification[]>;
  markAsRead(id: string): Promise<Notification>;
}
