/**
 * Items API endpoints
 */

import { apiRequest } from './client';
import type {
  GetItemsParams,
  CreateItemRequest,
  UpdateItemRequest,
  ItemsResponse,
  ItemResponse
} from '@/types/api';
import type { Item } from '@/types/models';

/**
 * Get items with optional filters
 */
export async function getItems(params?: GetItemsParams): Promise<Item[]> {
  const query = new URLSearchParams(params as any).toString();
  const response = await apiRequest<ItemsResponse>(
    `/api/mobile/items${query ? `?${query}` : ''}`
  );
  return response.items;
}

/**
 * Get today's items (pinned, due today, or reminding today)
 */
export async function getTodayItems(): Promise<Item[]> {
  const response = await apiRequest<ItemsResponse>('/api/mobile/items/today');
  return response.items;
}

/**
 * Get a single item by ID
 */
export async function getItem(id: string): Promise<Item> {
  const response = await apiRequest<ItemResponse>(`/api/mobile/items/${id}`);
  return response.item;
}

/**
 * Create a new item
 */
export async function createItem(data: CreateItemRequest): Promise<Item> {
  const response = await apiRequest<ItemResponse>('/api/mobile/items', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return response.item;
}

/**
 * Update an existing item
 */
export async function updateItem(
  id: string,
  data: UpdateItemRequest
): Promise<Item> {
  const response = await apiRequest<ItemResponse>(`/api/mobile/items/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
  return response.item;
}

/**
 * Delete an item
 */
export async function deleteItem(id: string): Promise<void> {
  await apiRequest<{ success: true }>(`/api/mobile/items/${id}`, {
    method: 'DELETE',
  });
}
