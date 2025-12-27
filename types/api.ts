/**
 * API request and response types
 */

import type { Item, Collection, CollectionWithItems, Attachment, User, Workspace, ItemType, ItemStatus } from './models';

// Auth API types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  email: string;
  password: string;
  name?: string;
}

export interface AuthResponse {
  success: true;
  token: string;
  user: User;
  workspace: Workspace;
}

export interface MeResponse {
  success: true;
  user: User;
  workspace: Workspace;
}

// Items API types
export interface GetItemsParams {
  collectionId?: string;
  type?: ItemType;
  status?: ItemStatus;
  search?: string;
}

export interface CreateItemRequest {
  type: ItemType;
  title: string;
  content?: string;
  url?: string;
  collectionId?: string;
  dueAt?: string;
  remindAt?: string;
  tags?: string[];
  pinned?: boolean;
}

export interface UpdateItemRequest {
  title?: string;
  content?: string | null;
  url?: string | null;
  collectionId?: string | null;
  dueAt?: string | null;
  remindAt?: string | null;
  tags?: string[];
  pinned?: boolean;
  status?: ItemStatus;
}

export interface ItemsResponse {
  success: true;
  items: Item[];
}

export interface ItemResponse {
  success: true;
  item: Item;
}

// Collections API types
export interface CreateCollectionRequest {
  name: string;
}

export interface CollectionsResponse {
  success: true;
  collections: Collection[];
}

export interface CollectionResponse {
  success: true;
  collection: CollectionWithItems;
}

// Attachments API types
export interface AttachmentResponse {
  success: true;
  attachment: Attachment;
}

// Error response type
export interface ErrorResponse {
  success: false;
  error: string;
}

// Generic API response types
export type APIResponse<T> = T | ErrorResponse;
