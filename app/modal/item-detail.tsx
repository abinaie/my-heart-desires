/**
 * Item Detail modal - view and edit item
 */

import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
  Switch,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { NotificationSettings } from '@/components/notifications/NotificationSettings';
import { getItem, updateItem, deleteItem } from '@/lib/api/items';
import { syncItemNotification } from '@/lib/notifications/sync';
import { cancelItemNotification } from '@/lib/notifications/manager';
import type { Item, ItemStatus } from '@/types/models';

export default function ItemDetailModal() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [item, setItem] = useState<Item | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [url, setUrl] = useState('');
  const [remindAt, setRemindAt] = useState<Date | null>(null);
  const [pinned, setPinned] = useState(false);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    if (id) {
      fetchItem();
    }
  }, [id]);

  const fetchItem = async () => {
    if (!id) return;

    try {
      const data = await getItem(id);
      setItem(data);

      // Initialize form state
      setTitle(data.title);
      setContent(data.content || '');
      setUrl(data.url || '');
      setRemindAt(data.remindAt ? new Date(data.remindAt) : null);
      setPinned(data.pinned);
      setIsDone(data.status === 'DONE');
    } catch (error) {
      console.error('Error fetching item:', error);
      Alert.alert('Error', 'Failed to load item');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!id || !title.trim()) {
      Alert.alert('Error', 'Title is required');
      return;
    }

    setSaving(true);
    try {
      const status: ItemStatus = isDone ? 'DONE' : 'OPEN';

      const updatedItem = await updateItem(id, {
        title: title.trim(),
        content: content.trim() || undefined,
        url: url.trim() || undefined,
        remindAt: remindAt?.toISOString(),
        pinned,
        status,
      });

      // Sync notification for updated item
      await syncItemNotification(updatedItem);

      Alert.alert('Success', 'Item updated successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error: any) {
      console.error('Error updating item:', error);
      Alert.alert('Error', error.message || 'Failed to update item');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Item',
      'Are you sure you want to delete this item? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: confirmDelete,
        },
      ]
    );
  };

  const confirmDelete = async () => {
    if (!id) return;

    setDeleting(true);
    try {
      await deleteItem(id);

      // Cancel notification for deleted item
      await cancelItemNotification(id);

      Alert.alert('Success', 'Item deleted successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error: any) {
      console.error('Error deleting item:', error);
      Alert.alert('Error', error.message || 'Failed to delete item');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (!item) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Item not found</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.closeButton}>
          <Ionicons name="close" size={28} color="#007AFF" />
        </Pressable>
        <Text style={styles.headerTitle}>Edit Item</Text>
        <Pressable
          onPress={handleSave}
          style={styles.saveButton}
          disabled={saving || deleting}
        >
          {saving ? (
            <ActivityIndicator size="small" color="#007AFF" />
          ) : (
            <Text style={styles.saveButtonText}>Save</Text>
          )}
        </Pressable>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardDismissMode="on-drag"
      >
        {/* Type Badge */}
        <View style={styles.section}>
          <View style={styles.typeBadge}>
            <Ionicons
              name={
                item.type === 'TODO'
                  ? 'checkmark-circle-outline'
                  : item.type === 'LINK'
                  ? 'link'
                  : item.type === 'NOTE'
                  ? 'document-text-outline'
                  : 'alarm-outline'
              }
              size={16}
              color="#007AFF"
            />
            <Text style={styles.typeBadgeText}>{item.type}</Text>
          </View>
        </View>

        {/* Title */}
        <View style={styles.section}>
          <Text style={styles.label}>Title</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="Enter title..."
            placeholderTextColor="#C7C7CC"
            multiline
          />
        </View>

        {/* Content */}
        <View style={styles.section}>
          <Text style={styles.label}>Notes</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={content}
            onChangeText={setContent}
            placeholder="Add notes..."
            placeholderTextColor="#C7C7CC"
            multiline
            numberOfLines={4}
          />
        </View>

        {/* URL (if applicable) */}
        {item.type === 'LINK' && (
          <View style={styles.section}>
            <Text style={styles.label}>URL</Text>
            <TextInput
              style={styles.input}
              value={url}
              onChangeText={setUrl}
              placeholder="https://..."
              placeholderTextColor="#C7C7CC"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
            />
          </View>
        )}

        {/* Reminder */}
        <View style={styles.section}>
          <NotificationSettings
            remindAt={remindAt}
            onChange={setRemindAt}
          />
        </View>

        {/* Toggles */}
        <View style={styles.section}>
          <View style={styles.toggleRow}>
            <View style={styles.toggleLabel}>
              <Ionicons name="pin" size={20} color="#FF9500" />
              <Text style={styles.toggleLabelText}>Pinned</Text>
            </View>
            <Switch
              value={pinned}
              onValueChange={setPinned}
              trackColor={{ false: '#E5E5EA', true: '#007AFF' }}
              thumbColor="#fff"
            />
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleLabel}>
              <Ionicons name="checkmark-circle" size={20} color="#34C759" />
              <Text style={styles.toggleLabelText}>Mark as done</Text>
            </View>
            <Switch
              value={isDone}
              onValueChange={setIsDone}
              trackColor={{ false: '#E5E5EA', true: '#34C759' }}
              thumbColor="#fff"
            />
          </View>
        </View>

        {/* Collection Info */}
        {item.collection && (
          <View style={styles.section}>
            <Text style={styles.label}>Collection</Text>
            <View style={styles.collectionBadge}>
              <Ionicons name="folder" size={16} color="#007AFF" />
              <Text style={styles.collectionBadgeText}>
                {item.collection.name}
              </Text>
            </View>
          </View>
        )}

        {/* Delete Button */}
        <View style={styles.section}>
          <Pressable
            style={styles.deleteButton}
            onPress={handleDelete}
            disabled={saving || deleting}
          >
            {deleting ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Ionicons name="trash" size={20} color="#fff" />
                <Text style={styles.deleteButtonText}>Delete Item</Text>
              </>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
  },
  errorText: {
    fontSize: 16,
    color: '#8E8E93',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  closeButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  saveButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    minWidth: 60,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 20,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#E8F4FD',
    borderRadius: 8,
  },
  typeBadgeText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#007AFF',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8E8E93',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    fontSize: 16,
    color: '#000',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 8,
  },
  toggleLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  toggleLabelText: {
    fontSize: 16,
    color: '#000',
  },
  collectionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  collectionBadgeText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  deleteButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
    backgroundColor: '#FF3B30',
    borderRadius: 8,
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
