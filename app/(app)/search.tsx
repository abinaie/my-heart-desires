/**
 * Search screen - search all items
 */

import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ItemCard } from '@/components/items/ItemCard';
import { getItems } from '@/lib/api/items';
import type { Item } from '@/types/models';

const DEBOUNCE_MS = 300;
const MIN_SEARCH_LENGTH = 2;

export default function SearchScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Clear existing timeout
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    // If query is empty or too short, reset
    if (searchQuery.trim().length < MIN_SEARCH_LENGTH) {
      setItems([]);
      setHasSearched(false);
      return;
    }

    // Set new debounce timeout
    debounceTimeout.current = setTimeout(() => {
      handleSearch(searchQuery.trim());
    }, DEBOUNCE_MS);

    // Cleanup
    return () => {
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }
    };
  }, [searchQuery]);

  const handleSearch = async (query: string) => {
    if (query.length < MIN_SEARCH_LENGTH) return;

    setLoading(true);
    try {
      const results = await getItems({ search: query });
      setItems(results);
      setHasSearched(true);
    } catch (error) {
      console.error('Error searching items:', error);
      Alert.alert('Error', 'Failed to search items');
    } finally {
      setLoading(false);
    }
  };

  const renderEmptyState = () => {
    if (!hasSearched && searchQuery.trim().length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Ionicons name="search-outline" size={64} color="#E5E5EA" />
          <Text style={styles.emptyTitle}>Search your items</Text>
          <Text style={styles.emptyText}>
            Enter at least {MIN_SEARCH_LENGTH} characters to search
          </Text>
        </View>
      );
    }

    if (searchQuery.trim().length > 0 && searchQuery.trim().length < MIN_SEARCH_LENGTH) {
      return (
        <View style={styles.emptyContainer}>
          <Ionicons name="text-outline" size={64} color="#E5E5EA" />
          <Text style={styles.emptyText}>
            Enter at least {MIN_SEARCH_LENGTH} characters to search
          </Text>
        </View>
      );
    }

    if (hasSearched && items.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Ionicons name="document-outline" size={64} color="#E5E5EA" />
          <Text style={styles.emptyTitle}>No results</Text>
          <Text style={styles.emptyText}>
            No items found for "{searchQuery}"
          </Text>
        </View>
      );
    }

    return null;
  };

  return (
    <View style={styles.container}>
      {/* Search Input */}
      <View style={styles.searchContainer}>
        <Ionicons
          name="search"
          size={20}
          color="#8E8E93"
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Search items..."
          placeholderTextColor="#C7C7CC"
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
          autoCorrect={false}
          clearButtonMode="while-editing"
        />
        {loading && (
          <ActivityIndicator
            size="small"
            color="#007AFF"
            style={styles.loadingIndicator}
          />
        )}
      </View>

      {/* Results List */}
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ItemCard item={item} />}
        ListEmptyComponent={renderEmptyState()}
        contentContainerStyle={[
          styles.listContent,
          items.length === 0 && styles.listContentEmpty,
        ]}
        keyboardDismissMode="on-drag"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#000',
    paddingVertical: 8,
  },
  loadingIndicator: {
    marginLeft: 8,
  },
  listContent: {
    padding: 20,
  },
  listContentEmpty: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#8E8E93',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#C7C7CC',
    textAlign: 'center',
    lineHeight: 20,
  },
});
