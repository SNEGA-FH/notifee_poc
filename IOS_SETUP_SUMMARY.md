# iOS Notifee Setup - Summary

## ✅ Completed Steps

### 1. Files Updated

- ✅ **Podfile** - Added Firebase Core, Firebase Messaging, and Notifee pods
- ✅ **AppDelegate.swift** - Added Firebase configuration and notification handling
- ✅ **Info.plist** - Added background modes and permission descriptions
- ✅ **NotifeeApp.entitlements** - Already had push notification capability
- ✅ **GoogleService-Info.plist** - Already in place at `ios/NotifeeApp/`

### 2. iOS Configuration Status

| Item | Status | Location |
|------|--------|----------|
| Bundle Identifier | ✅ `com.company.appname` | app.json, Xcode |
| GoogleService-Info.plist | ✅ Placed | ios/NotifeeApp/ |
| Push Notifications Capability | ✅ Enabled | NotifeeApp.entitlements |
| Background Modes | ✅ Configured | Info.plist |
| Firebase Pods | ✅ Added | Podfile |
| Notifee Pod | ✅ Added | Podfile |
| AppDelegate Methods | ✅ Added | AppDelegate.swift |

---

## 📋 What You Need To Do Next

### Step 1: Install Pods

Run these commands in terminal:

```bash
cd ios
pod install --repo-update
cd ..
```

### Step 2: Configure Xcode Capabilities

1. Open iOS project in Xcode:
   ```bash
   cd ios
   open NotifeeApp.xcworkspace
   ```

2. Select project in navigator:
   - Select **NotifeeApp** target (not the project)
   - Go to **"Signing & Capabilities"** tab

3. Add capabilities (click "+ Capability"):
   - **Push Notifications** (should already be there from entitlements)
   - **Background Modes** - Enable:
     - [x] Remote notifications
     - [x] Fetch
     - [x] Processing

4. Configure signing:
   - Team: Your Apple Developer team
   - Bundle Identifier: `com.company.appname`
   - Automatically manage signing: ✅ Checked

### Step 3: Configure APNs in Firebase

**Option A: APNs Auth Key (Recommended)**

1. Go to [Apple Developer Portal](https://developer.apple.com/account)
2. Navigate to Certificates, Identifiers & Profiles > Keys
3. Click "+" to create new key
4. Enable "Apple Push Notifications service (APNs)"
5. Download the `.p8` file
6. Note your Key ID and Team ID

7. In Firebase Console:
   - Go to Project Settings > Cloud Messaging
   - Under "iOS app configuration":
     - Upload APNs Auth Key (.p8 file)
     - Key ID: Your key's ID
     - Team ID: Your Apple Team ID (from Apple Developer portal)

**Option B: APNs Certificate**

1. Create Push Notification Certificate in Apple Developer Portal
2. Download and export as `.p12`
3. In Firebase Console:
   - Go to Project Settings > Cloud Messaging
   - Upload APNs Certificate (.p12 file)

### Step 4: Build and Test

```bash
# Prebuild iOS
npx expo prebuild --platform ios

# Build iOS app
npx expo run:ios
```

---

## 🔧 Code Features

Your notification service already supports:

### iOS Features Implemented:
- ✅ Permission request
- ✅ Local notifications
- ✅ Scheduled notifications
- ✅ FCM integration
- ✅ Foreground notification display
- ✅ Background notification handling
- ✅ Notification event listeners
- ✅ Notification actions (Open/Dismiss)
- ✅ iOS-specific notification options (critical, sound)

### Platform-Specific Handling:
```typescript
// Channel creation only on Android (iOS doesn't need channels)
if (Platform.OS === 'android') {
  this.channelId = await this.createChannel();
}

// iOS notification options
ios: {
  critical: false,
  sound: 'default',
}
```

---

## 📱 Testing Checklist

### Local Notifications:
- [ ] Display immediate notification
- [ ] Schedule notification for 10 seconds
- [ ] Test in foreground
- [ ] Test in background
- [ ] Cancel notification

### Remote Notifications:
- [ ] Get FCM token (check logs)
- [ ] Send test notification from Firebase Console
- [ ] Test in foreground
- [ ] Test in background
- [ ] Test when app is killed

### Advanced:
- [ ] Notification actions (Open/Dismiss)
- [ ] Notification tap handling
- [ ] Deep linking from notifications

---

## 🚨 Troubleshooting

### Build Errors

**Firebase pod not found:**
```bash
cd ios
pod repo update
pod install
```

**Module not found errors:**
```bash
# Clean and rebuild
cd ios
rm -rf Pods Podfile.lock
pod install
cd ..
npx expo prebuild --platform ios
npx expo run:ios
```

**Xcode build failed:**
1. Open `NotifeeApp.xcworkspace` in Xcode
2. Clean build folder: Cmd+Shift+K
3. Build: Cmd+B

### Push Notifications Not Working

**Check 1: Verify bundle ID**
- Xcode target: `com.company.appname`
- Firebase Console: Same bundle ID
- app.json: `com.company.appname`

**Check 2: APNs Configuration**
- Auth Key/Certificate uploaded to Firebase
- Team ID matches in Firebase and Apple Developer
- Key ID correct for Auth Key

**Check 3: Test with development build**
- Use development APNs (sandbox)
- App crashes in production builds might be silent

**Check 4: Console logs**
```bash
# Watch for notifications
xcrun simctl list booted  # Get simulator UDID
xcrun simctl push <UDID> com.company.appname "Test" "Hello"
```

### FCM Token Issues

**Token not received:**
1. Check FirebaseApp.configure() called in AppDelegate
2. Verify GoogleService-Info.plist is valid
3. Check console for Firebase initialization errors

**Token shows as nil:**
- Firebase might not be fully initialized
- Check network connectivity
- Try on physical device (simulator has limitations)

---

## 💰 Cost Summary

| Service | Cost |
|---------|------|
| Apple Developer Account | $99-299/year |
| APNs Service | FREE |
| Firebase Cloud Messaging | FREE |
| Notifee | FREE |
| Sending Notifications | Unlimited & FREE |

**Note:** Only the Apple Developer Account costs money, and it's required for any iOS development anyway!

---

## 📚 Additional Resources

- [Firebase Cloud Messaging iOS Setup](https://firebase.google.com/docs/cloud-messaging/ios/first-message)
- [Notifee iOS Documentation](https://notifee.app/react-native/docs/ios)
- [React Native Firebase](https://rnfirebase.io/messaging/usage)
- [Apple Push Notification Documentation](https://developer.apple.com/documentation/usernotifications)

---

## ✅ Quick Start Commands

```bash
# 1. Install pods
cd ios
pod install --repo-update
cd ..

# 2. Prebuild iOS
npx expo prebuild --platform ios

# 3. Open Xcode and configure signing
open ios/NotifeeApp.xcworkspace

# 4. Build and run
npx expo run:ios

# Or build from Xcode
# Select device and press Cmd+R
```

---

## 🎯 Expected Outcome

After completing these steps, you should have:
- ✅ iOS app with full notification support
- ✅ Local notifications (immediate and scheduled)
- ✅ Remote push notifications via FCM
- ✅ Notification actions and tap handling
- ✅ Cross-platform support (iOS + Android)

Good luck! 🚀

