/**
 * TypeScript types matching the backend Prisma schema
 */

export type ItemType = 'TODO' | 'LINK' | 'NOTE' | 'REMINDER';
export type ItemStatus = 'OPEN' | 'DONE' | 'ARCHIVED';
export type Role = 'OWNER' | 'MEMBER';

export interface User {
  id: string;
  email: string;
  name: string | null;
}

export interface Workspace {
  id: string;
  name: string;
}

export interface Collection {
  id: string;
  workspaceId: string;
  name: string;
  createdAt: string;
  itemCount?: number;
}

export interface Attachment {
  id: string;
  workspaceId: string;
  itemId: string;
  kind: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
}

export interface Item {
  id: string;
  workspaceId: string;
  collectionId: string | null;
  type: ItemType;
  title: string;
  content: string | null;
  url: string | null;
  dueAt: string | null;
  remindAt: string | null;
  status: ItemStatus;
  pinned: boolean;
  tags: string[];
  lastRemindedAt: string | null;
  createdAt: string;
  updatedAt: string;
  collection: Pick<Collection, 'id' | 'name'> | null;
  attachments: Attachment[];
}

export interface CollectionWithItems extends Collection {
  items: Item[];
}
