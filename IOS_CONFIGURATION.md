# iOS Configuration for Notifee + FCM - Complete Setup Guide

## Prerequisites

### ✅ Already Completed
- [x] Bundle ID configured: `com.company.appname`
- [x] GoogleService-Info.plist downloaded
- [x] React Native Firebase packages installed
- [x] Notifee package installed

### 📋 What You Need Next

#### 1. Apple Developer Account
- **Individual**: $99 USD/year
- **Company**: $299 USD/year
- Required for: iOS development, Push Notifications, App Store distribution

#### 2. APNs Setup (Choose one option)

**Option A: APNs Auth Key (Recommended - FREE)**
1. Go to [Apple Developer Portal](https://developer.apple.com/account)
2. Navigate to Certificates, Identifiers & Profiles > Keys
3. Click "+" to create new key
4. Enable "Apple Push Notifications service (APNs)"
5. Download the `.p8` file
6. Note the Key ID

**Option B: APNs Certificate (Also FREE)**
1. Go to Apple Developer Portal > Certificates
2. Click "+" to create new certificate
3. Select "Apple Push Notification Service SSL (Sandbox & Production)"
4. Create Certificate Signing Request (CSR)
5. Download the `.cer` file
6. Export to `.p12` (password protected)

#### 3. Firebase APNs Configuration
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Go to Project Settings > Cloud Messaging
4. Under "iOS app configuration":
   - **For Auth Key**: Upload `.p8` file, enter Key ID and Team ID
   - **For Certificate**: Upload `.p12` file and password

---

## Step 1: Place GoogleService-Info.plist

**File location:**
```
NotifeeApp/ios/NotifeeApp/GoogleService-Info.plist
```

**How to add to Xcode:**
1. Open iOS project in Xcode:
   ```bash
   cd ios
   open NotifeeApp.xcworkspace
   ```
2. Right-click on "NotifeeApp" folder in project navigator
3. Select "Add Files to NotifeeApp"
4. Choose `GoogleService-Info.plist`
5. Ensure "Copy items if needed" is checked
6. Add to target "NotifeeApp"

---

## Step 2: Update Podfile

The Podfile needs Firebase and Notifee pods. Update your `ios/Podfile`:

```ruby
require File.join(File.dirname(`node --print "require.resolve('expo/package.json')"`), "scripts/autolinking")
require File.join(File.dirname(`node --print "require.resolve('react-native/package.json')"`), "scripts/react_native_pods")

require 'json'
podfile_properties = JSON.parse(File.read(File.join(__dir__, 'Podfile.properties.json'))) rescue {}

def ccache_enabled?(podfile_properties)
  # Environment variable takes precedence
  return ENV['USE_CCACHE'] == '1' if ENV['USE_CCACHE']
  
  # Fall back to Podfile properties
  podfile_properties['apple.ccacheEnabled'] == 'true'
end

ENV['RCT_NEW_ARCH_ENABLED'] ||= '0' if podfile_properties['newArchEnabled'] == 'false'
ENV['EX_DEV_CLIENT_NETWORK_INSPECTOR'] ||= podfile_properties['EX_DEV_CLIENT_NETWORK_INSPECTOR']
ENV['RCT_USE_RN_DEP'] ||= '1' if podfile_properties['ios.buildReactNativeFromSource'] != 'true' && podfile_properties['newArchEnabled'] != 'false'
ENV['RCT_USE_PREBUILT_RNCORE'] ||= '1' if podfile_properties['ios.buildReactNativeFromSource'] != 'true' && podfile_properties['newArchEnabled'] != 'false'
platform :ios, podfile_properties['ios.deploymentTarget'] || '15.1'

# Enable modular headers for Firebase Swift pods
use_modular_headers!

prepare_react_native_project!

target 'NotifeeApp' do
  use_expo_modules!

  if ENV['EXPO_USE_COMMUNITY_AUTOLINKING'] == '1'
    config_command = ['node', '-e', "process.argv=['', '', 'config'];require('@react-native-community/cli').run()"];
  else
    config_command = [
      'node',
      '--no-warnings',
      '--eval',
      'require(\'expo/bin/autolinking\')',
      'expo-modules-autolinking',
      'react-native-config',
      '--json',
      '--platform',
      'ios'
    ]
  end

  config = use_native_modules!(config_command)

  use_frameworks! :linkage => podfile_properties['ios.useFrameworks'].to_sym if podfile_properties['ios.useFrameworks']
  use_frameworks! :linkage => ENV['USE_FRAMEWORKS'].to_sym if ENV['USE_FRAMEWORKS']

  # ===== FIREBASE & NOTIFEE PODS =====
  pod 'Firebase/Core', :modular_headers => true
  pod 'Firebase/Messaging', :modular_headers => true
  pod 'RNNotifee', :path => '../node_modules/@notifee/react-native/RNNotifee.podspec'
  # ================================

  use_react_native!(
    :path => config[:reactNativePath],
    :hermes_enabled => podfile_properties['expo.jsEngine'] == nil || podfile_properties['expo.jsEngine'] == 'hermes',
    :app_path => "#{Pod::Config.instance.installation_root}/..",
    :privacy_file_aggregation_enabled => podfile_properties['apple.privacyManifestAggregationEnabled'] != 'false',
  )

  post_install do |installer|
    react_native_post_install(
      installer,
      config[:reactNativePath],
      :mac_catalyst_enabled => false,
      :ccache_enabled => ccache_enabled?(podfile_properties),
    )
    
    # Fix for Firebase pods
    installer.pods_project.targets.each do |target|
      if target.name == 'Firebase'
        target.build_configurations.each do |config|
          config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '13.0'
        end
      end
      
      # Fix for Swift modules
      target.build_configurations.each do |config|
        if config.build_settings['SWIFT_VERSION'].nil? || config.build_settings['SWIFT_VERSION'].empty?
          config.build_settings['SWIFT_VERSION'] = '5.0'
        end
      end
    end
  end
end
```

---

## Step 3: Update Info.plist

Add required permissions and background modes. Update `ios/NotifeeApp/Info.plist`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <!-- Other existing keys... -->
    
    <!-- Background Modes -->
    <key>UIBackgroundModes</key>
    <array>
        <string>fetch</string>
        <string>remote-notification</string>
        <string>processing</string>
    </array>
    
    <!-- Required for iOS 10+ -->
    <key>NSAppTransportSecurity</key>
    <dict>
        <key>NSAllowsArbitraryLoads</key>
        <true/>
    </dict>
    
    <!-- For notification presentation (iOS 10-12) -->
    <key>FirebaseAppDelegateProxyEnabled</key>
    <false/>
    
    <!-- Privacy descriptions -->
    <key>NSUserNotificationUsageDescription</key>
    <string>We need to show notifications to keep you updated.</string>
    
    <key>NSCameraUsageDescription</key>
    <string>Camera access is needed for certain features.</string>
    
    <key>NSPhotoLibraryUsageDescription</key>
    <string>Photo library access is needed for certain features.</string>
    
</dict>
</plist>
```

---

## Step 4: Update AppDelegate.swift

Add Firebase and Notifee configuration. Update `ios/NotifeeApp/AppDelegate.swift`:

```swift
import Expo
import React
import ReactAppDependencyProvider
import FirebaseCore
import FirebaseMessaging
import UserNotifications

@UIApplicationMain
public class AppDelegate: ExpoAppDelegate, UNUserNotificationCenterDelegate {
  var window: UIWindow?

  var reactNativeDelegate: ExpoReactNativeFactoryDelegate?
  var reactNativeFactory: RCTReactNativeFactory?

  public override func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {
    
    // ===== FIREBASE CONFIGURATION =====
    FirebaseApp.configure()
    
    // Set notification center delegate
    UNUserNotificationCenter.current().delegate = self
    
    // Register for remote notifications
    application.registerForRemoteNotifications()
    
    // Configure notification categories for Notifee
    configureNotificationCategories()
    // ================================
    
    let delegate = ReactNativeDelegate()
    let factory = ExpoReactNativeFactory(delegate: delegate)
    delegate.dependencyProvider = RCTAppDependencyProvider()

    reactNativeDelegate = delegate
    reactNativeFactory = factory
    bindReactNativeFactory(factory)

#if os(iOS) || os(tvOS)
    window = UIWindow(frame: UIScreen.main.bounds)
    factory.startReactNative(
      withModuleName: "main",
      in: window,
      launchOptions: launchOptions)
#endif

    return super.application(application, didFinishLaunchingWithOptions: launchOptions)
  }

  // MARK: - Push Notification Methods
  
  // Handle registration for remote notifications
  public func application(
    _ application: UIApplication,
    didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data
  ) {
    // Send FCM token to Firebase
    Messaging.messaging().apnsToken = deviceToken
    Messaging.messaging().token(completion: { token, error in
      if let error = error {
        print("Error fetching FCM token: \(error)")
      } else if let token = token {
        print("FCM Token: \(token)")
      }
    })
  }
  
  public func application(
    _ application: UIApplication,
    didFailToRegisterForRemoteNotificationsWithError error: Error
  ) {
    print("Failed to register for remote notifications: \(error)")
  }
  
  // Handle notification received in foreground
  public func userNotificationCenter(
    _ center: UNUserNotificationCenter,
    willPresent notification: UNNotification,
    withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void
  ) {
    // Show notification even when app is in foreground
    completionHandler([.banner, .sound, .badge])
  }
  
  // Handle notification tap
  public func userNotificationCenter(
    _ center: UNUserNotificationCenter,
    didReceive response: UNNotificationResponse,
    withCompletionHandler completionHandler: @escaping () -> Void
  ) {
    let userInfo = response.notification.request.content.userInfo
    let actionIdentifier = response.actionIdentifier
    
    print("Notification tapped - Action: \(actionIdentifier)")
    print("Notification data: \(userInfo)")
    
    // Handle different actions
    if actionIdentifier == "OPEN" {
      // Handle open action
      print("User tapped Open action")
    } else if actionIdentifier == "DISMISS" {
      // Handle dismiss action
      print("User tapped Dismiss action")
    } else {
      // User tapped notification body
      print("User tapped notification body")
    }
    
    completionHandler()
  }
  
  // Configure notification categories and actions
  private func configureNotificationCategories() {
    // Create actions
    let openAction = UNNotificationAction(
      identifier: "OPEN",
      title: "Open",
      options: [.foreground]
    )
    
    let dismissAction = UNNotificationAction(
      identifier: "DISMISS",
      title: "Dismiss",
      options: [.destructive]
    )
    
    // Create category
    let category = UNNotificationCategory(
      identifier: "NOTIFEE_CATEGORY",
      actions: [openAction, dismissAction],
      intentIdentifiers: [],
      options: []
    )
    
    // Register categories
    let categories = [category]
    UNUserNotificationCenter.current().setNotificationCategories(Set(categories))
  }

  // Linking API
  public override func application(
    _ app: UIApplication,
    open url: URL,
    options: [UIApplication.OpenURLOptionsKey: Any] = [:]
  ) -> Bool {
    return super.application(app, open: url, options: options) || RCTLinkingManager.application(app, open: url, options: options)
  }

  // Universal Links
  public override func application(
    _ application: UIApplication,
    continue userActivity: NSUserActivity,
    restorationHandler: @escaping ([UIUserActivityRestoring]?) -> Void
  ) -> Bool {
    let result = RCTLinkingManager.application(application, continue: userActivity, restorationHandler: restorationHandler)
    return super.application(application, continue: userActivity, restorationHandler: restorationHandler) || result
  }
}

class ReactNativeDelegate: ExpoReactNativeFactoryDelegate {
  // Extension point for config-plugins

  override func sourceURL(for bridge: RCTBridge) -> URL? {
    // needed to return the correct URL for expo-dev-client.
    bridge.bundleURL ?? bundleURL()
  }

  override func bundleURL() -> URL? {
#if DEBUG
    return RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: ".expo/.virtual-metro-entry")
#else
    return Bundle.main.url(forResource: "main", withExtension: "jsbundle")
#endif
  }
}
```

---

## Step 5: Update entitlements

Add push notification entitlement to `ios/NotifeeApp/NotifeeApp.entitlements`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <!-- For Firebase Cloud Messaging -->
    <key>aps-environment</key>
    <string>development</string>
</dict>
</plist>
```

**Note:** Use `development` for testing, `production` for App Store builds.

---

## Step 6: Build and Test

### 1. Install pods:
```bash
cd ios
pod install --repo-update
cd ..
```

### 2. Build iOS app:
```bash
npx expo prebuild --platform ios
npx expo run:ios
```

### 3. Test notifications:

#### Local Notifications:
1. Press "Display Immediate Notification" button
2. Press "Schedule Notification (10s)" button and wait 10 seconds

#### Remote Notifications:
1. Get FCM token from logs (look for "FCM Token:")
2. Send test push notification from Firebase Console:
   - Go to Firebase Console > Cloud Messaging
   - Create new message
   - Target: Single device with your FCM token
   - Content: Title and body
   - Test with app in foreground, background, and killed states

---

## Troubleshooting

### Push notifications not working?
1. ✅ Verify bundle ID matches in:
   - Xcode target
   - Firebase Console
   - app.json
2. ✅ Check APNs auth key/certificate is valid and uploaded to Firebase
3. ✅ Test with sandbox: Use development APNs for simulator/debug builds

### FCM token not received?
1. ✅ Ensure Firebase is configured before requesting token
2. ✅ Check FirebaseApp.configure() is called in AppDelegate
3. ✅ Verify GoogleService-Info.plist is valid

### App crashes on notification?
1. ✅ Check AppDelegate methods are implemented correctly
2. ✅ Verify notification categories don't conflict
3. ✅ Test with development build first

### Notifee notifications not showing?
1. ✅ Check notification permissions are granted
2. ✅ Verify channel is created (Android needs channels, iOS doesn't)
3. ✅ Check console for Notifee logs

### Xcode capability missing?
1. Open `NotifeeApp.xcworkspace` in Xcode
2. Select project > NotifeeApp target
3. Go to "Signing & Capabilities"
4. Click "+ Capability"
5. Add "Push Notifications"
6. Add "Background Modes" with:
   - [x] Remote notifications
   - [x] Fetch
   - [x] Processing

---

## Testing Checklist

- [ ] Local notifications work in foreground
- [ ] Local notifications work in background
- [ ] Scheduled notifications trigger correctly
- [ ] Remote notifications work in foreground
- [ ] Remote notifications work in background
- [ ] Remote notifications work when app is killed
- [ ] Notification actions work (if configured)
- [ ] Deep linking from notifications works

---

## Additional Resources

- [Firebase Cloud Messaging iOS Docs](https://firebase.google.com/docs/cloud-messaging/ios/first-message)
- [Notifee iOS Documentation](https://notifee.app/react-native/docs/ios)
- [React Native Firebase](https://rnfirebase.io/messaging/usage)
- [Apple Push Notification Documentation](https://developer.apple.com/documentation/usernotifications)

---

## Cost Summary

| Item | Cost |
|------|------|
| Apple Developer Account | $99-299/year |
| APNs Service | FREE |
| Firebase Cloud Messaging | FREE |
| Notifee | FREE |
| Sending Notifications | Unlimited & FREE |

The only cost is the Apple Developer Account, which is required for any iOS app development anyway!

