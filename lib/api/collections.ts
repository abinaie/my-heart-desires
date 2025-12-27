/**
 * Collections API endpoints
 */

import { apiRequest } from './client';
import type {
  CreateCollectionRequest,
  CollectionsResponse,
  CollectionResponse
} from '@/types/api';
import type { Collection, CollectionWithItems } from '@/types/models';

/**
 * Get all collections
 */
export async function getCollections(): Promise<Collection[]> {
  const response = await apiRequest<CollectionsResponse>('/api/mobile/collections');
  return response.collections;
}

/**
 * Get a single collection with its items
 */
export async function getCollection(id: string): Promise<CollectionWithItems> {
  const response = await apiRequest<CollectionResponse>(`/api/mobile/collections/${id}`);
  return response.collection;
}

/**
 * Create a new collection
 */
export async function createCollection(name: string): Promise<Collection> {
  const response = await apiRequest<{ success: true; collection: Collection }>(
    '/api/mobile/collections',
    {
      method: 'POST',
      body: JSON.stringify({ name }),
    }
  );
  return response.collection;
}

/**
 * Delete a collection
 */
export async function deleteCollection(id: string): Promise<void> {
  await apiRequest<{ success: true }>(`/api/mobile/collections/${id}`, {
    method: 'DELETE',
  });
}
