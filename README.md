# My Heart Desires - Mobile App

iOS/Android mobile app for My Heart Desires, built with Expo and React Native.

## Features

- JWT-based authentication
- Quick capture for todos, links, notes, and reminders
- Local notifications (work even when app is closed on iOS)
- Collections for organizing items
- Search across all items
- Today view for pinned and due items
- Full CRUD operations on items
- Image attachments support

## Prerequisites

- Node.js 18+ and npm
- Backend API running on `http://localhost:3000` (or configure custom URL)
- iOS Simulator (for iOS development) or Android Emulator (for Android development)
- Expo CLI (installed via npm)

## Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment**:
   ```bash
   cp .env.example .env.local
   ```

   Edit `.env.local` and set your backend API URL:
   ```env
   EXPO_PUBLIC_API_URL=http://localhost:3000
   ```

3. **Ensure backend is running**:
   The backend API must be running before starting the mobile app. See the backend README for instructions.

## Running the App

### iOS Simulator

```bash
npm run ios
```

### Android Emulator

```bash
npm run android
```

### Web (for testing)

```bash
npm run web
```

### Development Mode

```bash
npm start
```

This will open Expo Dev Tools where you can:
- Press `i` to open iOS simulator
- Press `a` to open Android emulator
- Scan QR code with Expo Go app on physical device

## Project Structure

```
my-heart-desires/
├── app/                      # Expo Router screens
│   ├── (auth)/              # Authentication screens
│   ├── (app)/               # Main app with tab navigation
│   └── modal/               # Modal screens
├── components/              # Reusable components
│   ├── items/              # Item-related components
│   └── notifications/       # Notification components
├── lib/                     # Core logic
│   ├── api/                # API client functions
│   ├── auth/               # Authentication context
│   ├── notifications/       # Notification system
│   └── utils/              # Utility functions
└── types/                   # TypeScript type definitions
```

## Key Technologies

- **Expo SDK 54** - React Native framework
- **expo-router** - File-based routing
- **expo-notifications** - Local notifications
- **expo-secure-store** - Secure token storage
- **expo-image-picker** - Image attachments
- **date-fns** - Date formatting
- **TypeScript** - Type safety

## Authentication

The app uses JWT-based authentication:

1. Login/signup returns a JWT token containing only `userId`
2. Token is stored securely in `expo-secure-store`
3. Token is sent with all API requests via `Authorization: Bearer <token>` header
4. Workspace is determined server-side for security

## Notifications

iOS local notifications work even when the app is closed:

- Notifications are scheduled using `expo-notifications` with scheduled triggers
- On app start, all notifications are synced with backend item state
- When items are created/updated, notifications are synced
- When items are deleted or marked done, notifications are cancelled

## API Integration

All API calls go through `lib/api/client.ts` which:

- Auto-injects authentication headers
- Handles errors consistently
- Provides TypeScript types for all endpoints

## Building for Production

### iOS

```bash
eas build --platform ios
```

### Android

```bash
eas build --platform android
```

Note: You'll need to set up an Expo account and configure EAS Build. See [Expo documentation](https://docs.expo.dev/build/setup/) for details.

## Troubleshooting

### Cannot connect to backend

- Ensure backend is running on the configured URL
- For iOS simulator, use `http://localhost:3000`
- For Android emulator, use `http://10.0.2.2:3000` (Android emulator localhost)
- For physical device, use your computer's IP address (e.g., `http://192.168.1.100:3000`)

### Notifications not working

- Ensure notification permissions are granted (app will prompt on first launch)
- Check iOS Settings > Notifications > My Heart Desires
- Notifications only fire for OPEN items with future `remindAt` dates

### Login fails

- Verify backend API is running and accessible
- Check network logs in Expo Dev Tools
- Ensure credentials are correct

## License

Private project - All rights reserved.
