# NotifeeApp - React Native Expo 0.81.4 with Notifee & FCM

A complete React Native Expo app demonstrating local and remote notifications using Notifee and Firebase Cloud Messaging (FCM) without using Notifee as an Expo plugin.

## Features

- ✅ **Local Notifications** - Display immediate notifications
- ✅ **Scheduled Notifications** - Schedule notifications with delays (10+ seconds)
- ✅ **FCM Integration** - Remote push notifications support
- ✅ **Cross-platform** - Works on both iOS and Android
- ✅ **All States Coverage** - Foreground, Background, and Kill states
- ✅ **Manual Integration** - Notifee used without Expo plugins

## Project Structure

```
NotifeeApp/
├── app/
│   ├── _layout.tsx              # App entry with notification initialization
│   ├── (tabs)/
│   │   ├── _layout.tsx          # Tab navigation layout
│   │   └── index.tsx            # Home screen with notification buttons
│   └── modal.tsx
├── utils/
│   └── notifee.ts               # Notifee utility functions
├── services/
│   └── notification-service.ts  # Complete notification service
├── ANDROID_CONFIGURATION.md     # Android setup guide
├── IOS_CONFIGURATION.md         # iOS setup guide
├── package.json
└── README.md
```

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Platforms

#### Android
1. Create Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Add Android app with package name: `com.company.appname`
3. Download `google-services.json` to `android/app/`
4. Follow [ANDROID_CONFIGURATION.md](ANDROID_CONFIGURATION.md) for detailed setup

#### iOS
1. Add iOS app to Firebase project with bundle ID: `com.company.appname`
2. Download `GoogleService-Info.plist` to `ios/appname/`
3. Enable Push Notifications in Xcode capabilities
4. Follow [IOS_CONFIGURATION.md](IOS_CONFIGURATION.md) for detailed setup

### 3. Prebuild & Run

```bash
# For Android
npm run prebuild:android
npm run android

# For iOS
npm run prebuild:ios
npm run ios
```

## Usage

### Home Screen Buttons

The app includes two main buttons for testing notifications:

#### 1. Display Immediate Notification 📬
Click to show a local notification instantly.

```typescript
const handleDisplayNotification = async () => {
  const notificationId = await notificationService.showNotification(
    'Immediate Notification',
    'This is a local notification displayed immediately!'
  );
};
```

#### 2. Schedule Notification (10s) ⏰
Click to schedule a notification that will appear after 10 seconds.

```typescript
const handleScheduleNotification = async () => {
  const notificationId = await notificationService.scheduleNotificationAfter10Seconds(
    'Scheduled Notification',
    'This notification was scheduled to appear after 10 seconds!'
  );
};
```

## API Reference

### NotificationService Methods

| Method | Description | Parameters |
|--------|-------------|------------|
| `initialize()` | Initialize notification service | - |
| `showNotification(title, body, data?)` | Display immediate notification | title: string, body: string, data?: Record |
| `scheduleNotification(title, body, milliseconds, data?)` | Schedule notification | title, body, delay in ms, data? |
| `scheduleNotificationAfter10Seconds(title, body, data?)` | Schedule after 10s | title, body, data? |
| `cancelNotification(id)` | Cancel specific notification | notificationId: string |
| `cancelAllNotifications()` | Cancel all notifications | - |
| `getFCMToken()` | Get device FCM token | - |
| `getSettings()` | Get notification settings | - |
| `openSettings()` | Open system notification settings | - |

## Notification States Coverage

### Foreground State
- Notifications displayed using Notifee's `displayNotification()`
- Handled by `onForegroundEvent` listener
- Automatically shown even when app is active

### Background State
- Notifications handled by FCM background message handler
- Notifee displays notifications via event listeners
- Works when app is in background (not killed)

### Kill State
- **Android**: FCM high-priority messages wake the app
- **iOS**: Remote notifications handled by system
- Requires proper FCM configuration for reliable delivery

## Do You Need FCM?

### ✅ FCM is REQUIRED for:
- Remote push notifications from server
- Kill-state reliable delivery
- Cross-platform push (iOS + Android)

### ❌ FCM is NOT required for:
- Local notifications only
- Scheduled notifications
- Foreground/background notifications from app

## Troubleshooting

### Common Issues

#### Notifications not showing?
1. Check notification permissions are granted
2. Verify notification channel is created (Android)
3. Check console for errors: `adb logcat | grep -i notifee`

#### FCM not receiving?
1. Verify google-services.json/GoogleService-Info.plist is correct
2. Check package name matches Firebase configuration
3. Ensure Firebase is configured before requesting token

#### Scheduled notifications delayed?
- Android 12+ has strict background restrictions
- Use exact alarm permission for precise timing
- Test with app in foreground first

### Debug Commands

```bash
# Check Android notifications
adb logcat | grep -E "(notifee|firebase|messaging)"

# Clear all notifications
adb shell pm clear com.notifeeapp

# iOS simulator notifications
xcrun simctl push <device> com.notifeeapp '{"aps":{"alert":"test"}}'
```

## Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| @notifee/react-native | ^9.1.8 | Local & push notifications |
| @react-native-firebase/app | ^23.8.2 | Firebase core |
| @react-native-firebase/messaging | ^23.8.2 | FCM push notifications |
| expo-notifications | ^0.32.16 | Expo notification permissions |

## Scripts

```bash
npm start              # Start Expo dev server
npm run android        # Run on Android
npm run ios            # Run on iOS
npm run prebuild:ios   # Prebuild iOS (required after native config changes)
npm run prebuild:android # Prebuild Android
npm run build:ios      # Build for App Store (requires EAS)
npm run build:android  # Build for Play Store (requires EAS)
```

## Resources

- [Notifee Documentation](https://notifee.app/react-native/docs)
- [Firebase Cloud Messaging](https://firebase.google.com/docs/cloud-messaging)
- [React Native Firebase](https://rnfirebase.io/messaging/usage)
- [Expo Prebuild](https://docs.expo.dev/workflow/prebuild/)

## License

MIT

