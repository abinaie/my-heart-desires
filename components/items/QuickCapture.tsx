/**
 * QuickCapture component - fast input for creating items
 */

import { useState } from 'react';
import {
  View,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface QuickCaptureProps {
  onSubmit: (text: string) => void | Promise<void>;
  placeholder?: string;
}

export function QuickCapture({
  onSubmit,
  placeholder = 'Quick capture...',
}: QuickCaptureProps) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!text.trim()) return;

    setLoading(true);
    try {
      await onSubmit(text.trim());
      setText('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor="#C7C7CC"
        value={text}
        onChangeText={setText}
        multiline
        maxLength={500}
        editable={!loading}
        onSubmitEditing={handleSubmit}
        blurOnSubmit={false}
      />

      <Pressable
        style={styles.button}
        onPress={handleSubmit}
        disabled={!text.trim() || loading}
      >
        {loading ? (
          <ActivityIndicator size="small" color="#007AFF" />
        ) : (
          <Ionicons
            name="add-circle"
            size={32}
            color={text.trim() ? '#007AFF' : '#C7C7CC'}
          />
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    fontSize: 16,
    marginRight: 12,
    maxHeight: 100,
    color: '#000',
  },
  button: {
    padding: 4,
  },
});
