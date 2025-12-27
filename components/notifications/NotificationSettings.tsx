/**
 * NotificationSettings component - manage reminder date/time
 */

import { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';

interface NotificationSettingsProps {
  remindAt: Date | null;
  onChange: (date: Date | null) => void;
}

export function NotificationSettings({
  remindAt,
  onChange,
}: NotificationSettingsProps) {
  const [showPicker, setShowPicker] = useState(false);
  const [tempDate, setTempDate] = useState<Date>(remindAt || new Date());

  const handleDateChange = (
    event: DateTimePickerEvent,
    selectedDate?: Date
  ) => {
    if (Platform.OS === 'android') {
      setShowPicker(false);
    }

    if (event.type === 'set' && selectedDate) {
      setTempDate(selectedDate);
      onChange(selectedDate);
    } else if (event.type === 'dismissed') {
      setShowPicker(false);
    }
  };

  const handleSetReminder = () => {
    setShowPicker(true);
  };

  const handleClearReminder = () => {
    onChange(null);
    setShowPicker(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="alarm" size={20} color="#007AFF" />
        <Text style={styles.label}>Reminder</Text>
      </View>

      {remindAt ? (
        <View style={styles.reminderDisplay}>
          <View style={styles.reminderInfo}>
            <Text style={styles.reminderDate}>
              {format(remindAt, 'MMM d, yyyy')}
            </Text>
            <Text style={styles.reminderTime}>
              {format(remindAt, 'h:mm a')}
            </Text>
          </View>
          <View style={styles.buttons}>
            <Pressable
              style={styles.changeButton}
              onPress={handleSetReminder}
            >
              <Text style={styles.changeButtonText}>Change</Text>
            </Pressable>
            <Pressable
              style={styles.clearButton}
              onPress={handleClearReminder}
            >
              <Ionicons name="close-circle" size={24} color="#FF3B30" />
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable style={styles.setButton} onPress={handleSetReminder}>
          <Ionicons name="add-circle-outline" size={20} color="#007AFF" />
          <Text style={styles.setButtonText}>Set reminder</Text>
        </Pressable>
      )}

      {showPicker && (
        <DateTimePicker
          value={tempDate}
          mode="datetime"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleDateChange}
          minimumDate={new Date()}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  reminderDisplay: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reminderInfo: {
    flex: 1,
  },
  reminderDate: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
    marginBottom: 2,
  },
  reminderTime: {
    fontSize: 14,
    color: '#8E8E93',
  },
  buttons: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  changeButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#F2F2F7',
    borderRadius: 8,
  },
  changeButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#007AFF',
  },
  clearButton: {
    padding: 4,
  },
  setButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  setButtonText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '500',
  },
});
