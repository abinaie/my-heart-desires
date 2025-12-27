/**
 * Inbox screen - universal capture with recent items
 */

import { useState, useEffect } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { QuickCapture } from '@/components/items/QuickCapture';
import { ItemCard } from '@/components/items/ItemCard';
import { getItems, createItem } from '@/lib/api/items';
import { getCollections } from '@/lib/api/collections';
import { detectURL } from '@/lib/utils/url-detector';
import { syncItemNotification } from '@/lib/notifications/sync';
import type { Item, Collection } from '@/types/models';

export default function InboxScreen() {
  const [items, setItems] = useState<Item[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [collectionsData, itemsData] = await Promise.all([
        getCollections(),
        getItems({ status: 'OPEN' }),
      ]);
      setCollections(collectionsData);
      setItems(itemsData);
    } catch (error) {
      console.error('Error fetching data:', error);
      Alert.alert('Error', 'Failed to load items');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const handleQuickCapture = async (text: string) => {
    try {
      const url = detectURL(text);

      // Find Inbox collection
      const inboxCollection = collections.find((c) => c.name === 'Inbox');

      // Create item
      const newItem = await createItem({
        type: url ? 'LINK' : 'TODO',
        title: text,
        url: url || undefined,
        collectionId: inboxCollection?.id,
      });

      // Sync notification for new item
      await syncItemNotification(newItem);

      // Refresh items list
      await fetchData();
    } catch (error: any) {
      console.error('Error creating item:', error);
      Alert.alert('Error', error.message || 'Failed to create item');
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <QuickCapture
        onSubmit={handleQuickCapture}
        placeholder="Capture anything..."
      />

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ItemCard item={item} />}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#007AFF"
          />
        }
        contentContainerStyle={styles.listContent}
      />
    </View>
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
  listContent: {
    padding: 20,
  },
});
