# Complete Setup Guide - My Heart Desires Mobile App

This guide will help you set up both the backend API and mobile app.

## Overview

The system consists of two parts:
1. **Backend**: Next.js API with PostgreSQL database (`/Users/amirbinaie/Desktop/Project/Dev/minibox`)
2. **Mobile**: Expo React Native app (`/Users/amirbinaie/Desktop/Project/Dev/my-heart-desires`)

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL database
- iOS Simulator (for iOS development) or Android Emulator (for Android development)
- Git

## Part 1: Backend Setup

### 1. Navigate to backend directory

```bash
cd /Users/amirbinaie/Desktop/Project/Dev/minibox
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

Create `.env.local`:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your database credentials:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/myheartdesires"
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<generate-a-random-secret>
JWT_SECRET=<generate-another-random-secret>
```

To generate secrets:
```bash
openssl rand -base64 32
```

### 4. Set up database

```bash
# Create database tables
npx prisma db push

# (Optional) Seed with sample data
npx prisma db seed
```

### 5. Start backend server

```bash
npm run dev
```

Backend should now be running on `http://localhost:3000`

### 6. Test backend

Open `http://localhost:3000` in your browser. You should see the web app login page.

## Part 2: Mobile App Setup

### 1. Navigate to mobile app directory

```bash
cd /Users/amirbinaie/Desktop/Project/Dev/my-heart-desires
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

Create `.env.local`:

```bash
cp .env.example .env.local
```

The default configuration should work if backend is running on `localhost:3000`:

```env
EXPO_PUBLIC_API_URL=http://localhost:3000
```

**Important for Android Emulator**: If testing on Android emulator, use:
```env
EXPO_PUBLIC_API_URL=http://10.0.2.2:3000
```

**Important for Physical Device**: If testing on a physical device, use your computer's local IP:
```env
EXPO_PUBLIC_API_URL=http://192.168.1.XXX:3000
```

### 4. Start mobile app

```bash
npm start
```

This will open Expo Dev Tools in your browser.

### 5. Run on iOS Simulator

Press `i` in the terminal, or run:

```bash
npm run ios
```

### 6. Run on Android Emulator

Press `a` in the terminal, or run:

```bash
npm run android
```

### 7. Run on Physical Device

1. Install Expo Go app from App Store (iOS) or Play Store (Android)
2. Scan the QR code shown in Expo Dev Tools
3. Ensure your phone and computer are on the same WiFi network
4. Update `.env.local` with your computer's IP address

## Testing the Complete System

### 1. Create an account

1. Open mobile app
2. Tap "Sign up"
3. Enter name, email, password
4. Tap "Create Account"

### 2. Create your first item

1. On Inbox screen, type "Test item" in the quick capture
2. Tap the add button
3. Item should appear in the list

### 3. Set a reminder

1. Tap on the item to open details
2. Tap "Set reminder"
3. Pick a date/time (must be in the future)
4. Tap "Save"
5. You should receive a notification at the scheduled time

### 4. Explore features

- **Today**: See pinned items and items due today
- **Inbox**: Quick capture and recent items
- **Collections**: Organize items into collections
- **Search**: Search across all items

## Troubleshooting

### Backend won't start

- Ensure PostgreSQL is running
- Check DATABASE_URL in `.env.local`
- Run `npx prisma db push` to create tables

### Mobile app can't connect to backend

- Ensure backend is running (`http://localhost:3000`)
- Check EXPO_PUBLIC_API_URL in mobile `.env.local`
- For Android emulator, use `http://10.0.2.2:3000`
- For physical device, use your computer's local IP

### Notifications not working

- Grant notification permissions when prompted
- iOS Settings > Notifications > My Heart Desires > Allow Notifications
- Only future dates trigger notifications
- Only OPEN items with remindAt set will notify

### Login fails

- Check backend is accessible
- View logs in Expo Dev Tools (press `shift + m` to open React DevTools)
- Check backend API logs for errors

## Development Tips

### Reset Everything

```bash
# Backend - reset database
cd /Users/amirbinaie/Desktop/Project/Dev/minibox
npx prisma migrate reset

# Mobile - clear app data
# On iOS simulator: Device > Erase All Content and Settings
# On Android emulator: Settings > Apps > My Heart Desires > Clear Data
```

### View Backend API Logs

Backend logs appear in the terminal where you ran `npm run dev`

### View Mobile App Logs

Mobile logs appear in:
1. Expo Dev Tools (browser)
2. Terminal where you ran `npm start`
3. React Native DevTools (press `j` in terminal)

### Test Notifications

1. Create an item
2. Set reminder for 1 minute in the future
3. Wait for notification
4. Should appear even if app is closed (iOS)

## Next Steps

- Customize app icon and splash screen in `app.json`
- Deploy backend to production (Vercel, Railway, etc.)
- Build mobile app for production with EAS Build
- Configure push notifications for production

## Support

For issues:
1. Check backend logs
2. Check mobile app logs in Expo Dev Tools
3. Verify environment variables
4. Ensure both backend and mobile are on compatible versions

## Architecture Notes

### Authentication Flow

1. Mobile app sends email/password to `/api/mobile/auth/login`
2. Backend validates credentials and returns JWT (contains only `userId`)
3. Mobile app stores JWT in `expo-secure-store`
4. All subsequent requests include `Authorization: Bearer <token>` header
5. Backend extracts `userId` from JWT and determines `workspaceId` server-side

### Notification Flow

1. App requests notification permissions on launch
2. When item with `remindAt` is created/updated, notification is scheduled
3. iOS schedules notification at device level (works when app closed)
4. When item is deleted or marked done, notification is cancelled
5. On app restart, all notifications are synced with backend state

## File Structure

```
minibox/                        # Backend
├── app/api/mobile/            # Mobile API endpoints
├── lib/
│   ├── mobile-auth.ts         # JWT auth middleware
│   └── actions/               # Server actions (used by web)
└── prisma/schema.prisma       # Database schema

my-heart-desires/              # Mobile
├── app/                       # Screens (expo-router)
├── components/                # Reusable components
├── lib/
│   ├── api/                  # API client
│   ├── auth/                 # Auth context
│   └── notifications/         # Notification system
└── types/                     # TypeScript types
```

Good luck! 🚀
