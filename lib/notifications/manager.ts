/**
 * Notification manager - schedule and cancel notifications
 */

import * as Notifications from 'expo-notifications';
import type { Item } from '@/types/models';
import {
  getNotificationIdForItem,
  setNotificationForItem,
  removeNotificationForItem,
} from './storage';
import { checkNotificationPermissions } from './permissions';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

/**
 * Schedule a notification for an item
 */
export async function scheduleItemNotification(
  item: Item
): Promise<string | null> {
  // Only schedule if item has remindAt and is OPEN
  if (!item.remindAt || item.status !== 'OPEN') {
    return null;
  }

  // Check permissions
  const hasPermission = await checkNotificationPermissions();
  if (!hasPermission) {
    console.warn('Notification permissions not granted');
    return null;
  }

  try {
    const remindDate = new Date(item.remindAt);
    const now = new Date();

    // Don't schedule if date is in the past
    if (remindDate <= now) {
      console.warn('Reminder date is in the past, skipping notification');
      return null;
    }

    // Cancel existing notification for this item if any
    const existingNotificationId = await getNotificationIdForItem(item.id);
    if (existingNotificationId) {
      await Notifications.cancelScheduledNotificationAsync(existingNotificationId);
    }

    // Schedule new notification
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: item.title,
        body: item.content || 'You have a reminder',
        data: { itemId: item.id },
        sound: true,
      },
      trigger: {
        date: remindDate,
      },
    });

    // Store mapping
    await setNotificationForItem(item.id, notificationId);

    console.log(`Scheduled notification ${notificationId} for item ${item.id} at ${remindDate.toISOString()}`);

    return notificationId;
  } catch (error) {
    console.error('Error scheduling notification:', error);
    return null;
  }
}

/**
 * Cancel notification for an item
 */
export async function cancelItemNotification(itemId: string): Promise<void> {
  try {
    const notificationId = await getNotificationIdForItem(itemId);
    if (notificationId) {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
      await removeNotificationForItem(itemId);
      console.log(`Cancelled notification ${notificationId} for item ${itemId}`);
    }
  } catch (error) {
    console.error('Error cancelling notification:', error);
  }
}

/**
 * Cancel all scheduled notifications
 */
export async function cancelAllNotifications(): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    console.log('Cancelled all scheduled notifications');
  } catch (error) {
    console.error('Error cancelling all notifications:', error);
  }
}

/**
 * Get all scheduled notifications
 */
export async function getAllScheduledNotifications() {
  try {
    return await Notifications.getAllScheduledNotificationsAsync();
  } catch (error) {
    console.error('Error getting scheduled notifications:', error);
    return [];
  }
}
