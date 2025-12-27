/**
 * Attachments API endpoints
 */

import * as SecureStore from 'expo-secure-store';
import { API_URL } from './client';
import type { Attachment } from '@/types/models';
import type { AttachmentResponse } from '@/types/api';

/**
 * Upload an image attachment for an item
 * Uses FormData for multipart upload
 */
export async function uploadAttachment(
  itemId: string,
  fileUri: string
): Promise<Attachment> {
  const token = await SecureStore.getItemAsync('auth_token');

  const formData = new FormData();
  formData.append('itemId', itemId);

  // Extract filename from URI
  const filename = fileUri.split('/').pop() || 'photo.jpg';

  // Append file to FormData
  // @ts-ignore - React Native FormData accepts this format
  formData.append('file', {
    uri: fileUri,
    type: 'image/jpeg', // Could detect from file extension
    name: filename,
  });

  const response = await fetch(`${API_URL}/api/mobile/attachments`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      // Note: Don't set Content-Type for FormData - browser/RN sets it automatically with boundary
    },
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Upload failed');
  }

  const result = data as AttachmentResponse;
  return result.attachment;
}

/**
 * Delete an attachment
 */
export async function deleteAttachment(id: string): Promise<void> {
  const token = await SecureStore.getItemAsync('auth_token');

  const response = await fetch(`${API_URL}/api/mobile/attachments/${id}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || 'Delete failed');
  }
}
