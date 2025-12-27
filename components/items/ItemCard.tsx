/**
 * ItemCard component - displays an item
 */

import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import type { Item } from '@/types/models';

interface ItemCardProps {
  item: Item;
  onPress?: () => void;
}

export function ItemCard({ item, onPress }: ItemCardProps) {
  const router = useRouter();

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      // Navigate to item detail modal
      router.push(`/modal/item-detail?id=${item.id}`);
    }
  };

  const getTypeIcon = () => {
    switch (item.type) {
      case 'TODO':
        return 'checkmark-circle-outline';
      case 'LINK':
        return 'link';
      case 'NOTE':
        return 'document-text-outline';
      case 'REMINDER':
        return 'alarm-outline';
      default:
        return 'document-outline';
    }
  };

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        pressed && styles.cardPressed,
      ]}
      onPress={handlePress}
    >
      <View style={styles.header}>
        <View style={styles.typeContainer}>
          <Ionicons name={getTypeIcon()} size={16} color="#8E8E93" />
        </View>
        <View style={styles.headerRight}>
          {item.pinned && (
            <Ionicons name="pin" size={16} color="#FF9500" />
          )}
          {item.status === 'DONE' && (
            <Ionicons name="checkmark-circle" size={16} color="#34C759" />
          )}
        </View>
      </View>

      <Text style={styles.title} numberOfLines={2}>
        {item.title}
      </Text>

      {item.content && (
        <Text style={styles.content} numberOfLines={2}>
          {item.content}
        </Text>
      )}

      <View style={styles.footer}>
        {item.collection && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{item.collection.name}</Text>
          </View>
        )}

        {item.remindAt && (
          <View style={styles.reminder}>
            <Ionicons name="alarm" size={12} color="#FF9500" />
            <Text style={styles.reminderText}>
              {format(new Date(item.remindAt), 'MMM d, h:mm a')}
            </Text>
          </View>
        )}

        {item.dueAt && (
          <View style={styles.due}>
            <Ionicons name="calendar" size={12} color="#007AFF" />
            <Text style={styles.dueText}>
              {format(new Date(item.dueAt), 'MMM d')}
            </Text>
          </View>
        )}
      </View>

      {item.tags.length > 0 && (
        <View style={styles.tags}>
          {item.tags.slice(0, 3).map((tag) => (
            <Text key={tag} style={styles.tag}>
              #{tag}
            </Text>
          ))}
          {item.tags.length > 3 && (
            <Text style={styles.tag}>+{item.tags.length - 3}</Text>
          )}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  cardPressed: {
    opacity: 0.7,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  typeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerRight: {
    flexDirection: 'row',
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  content: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 8,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  badge: {
    backgroundColor: '#F2F2F7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '500',
  },
  reminder: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  reminderText: {
    fontSize: 12,
    color: '#FF9500',
  },
  due: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dueText: {
    fontSize: 12,
    color: '#007AFF',
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  tag: {
    fontSize: 12,
    color: '#8E8E93',
  },
});
