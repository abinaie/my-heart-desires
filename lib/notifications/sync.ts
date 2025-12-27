/**
 * Notification sync - synchronize notifications with backend state
 */

import type { Item } from '@/types/models';
import { scheduleItemNotification, cancelItemNotification } from './manager';
import {
  getNotificationMappings,
  removeNotificationForItem,
} from './storage';

/**
 * Sync notification for a single item
 * - Cancels existing notification if present
 * - Schedules new notification if item has remindAt and status is OPEN
 */
export async function syncItemNotification(item: Item): Promise<void> {
  try {
    // Always cancel existing notification first
    await cancelItemNotification(item.id);

    // Schedule new notification if conditions are met
    if (item.remindAt && item.status === 'OPEN') {
      await scheduleItemNotification(item);
    }
  } catch (error) {
    console.error(`Error syncing notification for item ${item.id}:`, error);
  }
}

/**
 * Sync all notifications with current items
 * - Called on app start
 * - Reconciles stored mappings with actual item state
 * - Cleans up stale mappings for deleted items
 */
export async function syncAllNotifications(items: Item[]): Promise<void> {
  try {
    console.log(`Syncing notifications for ${items.length} items`);

    // Get current mappings
    const mappings = await getNotificationMappings();
    const mappedItemIds = Object.keys(mappings);

    // Create a set of current item IDs for fast lookup
    const currentItemIds = new Set(items.map((item) => item.id));

    // Clean up stale mappings (for deleted items)
    for (const itemId of mappedItemIds) {
      if (!currentItemIds.has(itemId)) {
        console.log(`Cleaning up stale notification mapping for item ${itemId}`);
        await cancelItemNotification(itemId);
      }
    }

    // Sync all current items
    for (const item of items) {
      await syncItemNotification(item);
    }

    console.log('Notification sync completed');
  } catch (error) {
    console.error('Error syncing all notifications:', error);
  }
}

/**
 * Cancel and remove notification for a deleted item
 */
export async function handleItemDeleted(itemId: string): Promise<void> {
  try {
    await cancelItemNotification(itemId);
    await removeNotificationForItem(itemId);
  } catch (error) {
    console.error(`Error handling deleted item ${itemId}:`, error);
  }
}

/**
 * Sync notification when item is marked as done
 */
export async function handleItemCompleted(itemId: string): Promise<void> {
  try {
    // Cancel notification when item is marked as done
    await cancelItemNotification(itemId);
  } catch (error) {
    console.error(`Error handling completed item ${itemId}:`, error);
  }
}
