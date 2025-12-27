/**
 * Notification storage - maps itemId to notificationId
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@notification_mappings';

export interface NotificationMapping {
  [itemId: string]: string; // itemId -> notificationId
}

/**
 * Get all notification mappings
 */
export async function getNotificationMappings(): Promise<NotificationMapping> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error('Error getting notification mappings:', error);
    return {};
  }
}

/**
 * Get notification ID for a specific item
 */
export async function getNotificationIdForItem(
  itemId: string
): Promise<string | null> {
  const mappings = await getNotificationMappings();
  return mappings[itemId] || null;
}

/**
 * Set notification ID for an item
 */
export async function setNotificationForItem(
  itemId: string,
  notificationId: string
): Promise<void> {
  try {
    const mappings = await getNotificationMappings();
    mappings[itemId] = notificationId;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(mappings));
  } catch (error) {
    console.error('Error setting notification for item:', error);
  }
}

/**
 * Remove notification mapping for an item
 */
export async function removeNotificationForItem(itemId: string): Promise<void> {
  try {
    const mappings = await getNotificationMappings();
    delete mappings[itemId];
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(mappings));
  } catch (error) {
    console.error('Error removing notification for item:', error);
  }
}

/**
 * Clear all notification mappings
 */
export async function clearAllNotificationMappings(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing notification mappings:', error);
  }
}
