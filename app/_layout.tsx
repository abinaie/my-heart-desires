/**
 * Root layout - wraps entire app with AuthProvider
 */

import { Stack } from 'expo-router';
import { AuthProvider } from '@/lib/auth/context';

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(app)" />
        <Stack.Screen
          name="modal/item-detail"
          options={{
            presentation: 'modal',
            headerShown: true,
            title: 'Item Details',
          }}
        />
      </Stack>
    </AuthProvider>
  );
}
