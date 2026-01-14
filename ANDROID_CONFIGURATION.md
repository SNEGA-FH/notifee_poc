# Android Configuration for Notifee + FCM

## Prerequisites

### 1. Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or use existing one
3. Add Android app to your project:
   - Package name: `com.company.appname` (matches your `app.json` slug)
   - App nickname: `NotifeeApp`
   - Debug signing certificate: Optional for development

### 2. Download google-services.json
After adding Android app, download `google-services.json` and place it in:
```
android/app/google-services.json
```

### 3. Configure android/build.gradle
Open `android/build.gradle` and add:

```gradle
// android/build.gradle
buildscript {
  dependencies {
    // ... existing dependencies
    classpath('com.google.gms:google-services:4.3.15') // Add this
  }
}

allprojects {
  repositories {
    // ... existing repositories
    maven {
      url 'https://google.mavenrepository.com' // Add this for FCM
    }
  }
}
```

### 4. Configure android/app/build.gradle
Open `android/app/build.gradle` and:

**At the top (after other apply statements):**
```gradle
apply plugin: 'com.google.gms.google-services' // Add this line
```

**In dependencies section:**
```gradle
dependencies {
  // ... existing dependencies
  
  // Notifee
  implementation project(':notifee_react-native')
  
  // React Native Firebase (add these)
  implementation platform('com.google.firebase:firebase-bom:32.0.0')
  implementation 'com.google.firebase:firebase-messaging'
  
  // For handling notification intents
  implementation 'androidx.core:core:1.10.0'
  implementation 'androidx.concurrent:concurrent-futures:1.1.0'
}
```

### 5. Update AndroidManifest.xml
Open `android/app/src/main/AndroidManifest.xml` and add these permissions and configurations:

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
  package="com.company.appname">

  <!-- Permissions -->
  <uses-permission android:name="android.permission.INTERNET" />
  <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
  <uses-permission android:name="android.permission.VIBRATE" />
  <uses-permission android:name="android.permission.WAKE_LOCK" />
  <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
  <uses-permission android:name="android.permission.EXPAND_STATUS_BAR" />
  
  <!-- For scheduled notifications (Android 12+ alarm restrictions) -->
  <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />
  <uses-permission android:name="android.permission.USE_EXACT_ALARM" />

  <application>
    <!-- Main Activity -->
    <activity
      android:name=".MainActivity"
      android:exported="true"
      android:launchMode="singleTop"
      android:theme="@style/AppTheme">
      <intent-filter>
        <action android:name="android.intent.action.MAIN" />
        <category android:name="android.intent.category.LAUNCHER" />
      </intent-filter>
    </activity>

    <!-- Firebase Cloud Messaging Service -->
    <service
      android:name=".java.com.company.appname.notifeeFirebaseMessagingService"
      android:exported="false">
      <intent-filter>
        <action android:name="com.google.firebase.MESSAGING_EVENT" />
      </intent-filter>
    </service>

    <!-- Notification Action Receiver -->
    <receiver
      android:name="notifee.notificationActionReceiver"
      android:exported="false">
      <intent-filter>
        <action android:name="notifee.action.TAP_ACTION" />
      </intent-filter>
    </receiver>

    <!-- BootstrapListener for FCM -->
    <meta-data
      android:name="firebase_messaging_auto_init_enabled"
      android:value="true" />
    <meta-data
      android:name="firebase_analytics_collection_enabled"
      android:value="true" />
      
  </application>
</manifest>
```

### 6. Create NotifeeFirebaseMessagingService.java
Create file: `android/app/src/main/java/com/company/appname/notifeeFirebaseMessagingService.java`

```java
package com.company.appname;

import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;
import android.util.Log;
import notifee.notification.Notification;
import notifee.notification.AndroidNotification;
import notifee.notification.NotificationManager;

public class notifeeFirebaseMessagingService extends FirebaseMessagingService {
    private static final String TAG = "notifeeFCMService";

    @Override
    public void onMessageReceived(RemoteMessage remoteMessage) {
        super.onMessageReceived(remoteMessage);
        Log.d(TAG, "From: " + remoteMessage.getFrom());

        // Check if message contains a data payload
        if (remoteMessage.getData().size() > 0) {
            Log.d(TAG, "Message data payload: " + remoteMessage.getData());
        }

        // Check if message contains a notification payload
        if (remoteMessage.getNotification() != null) {
            Log.d(TAG, "Message Notification Body: " + remoteMessage.getNotification().getBody());
            
            // Display notification using Notifee
            String title = remoteMessage.getNotification().getTitle();
            String body = remoteMessage.getNotification().getBody();
            
            if (title != null && body != null) {
                displayNotifeeNotification(title, body, remoteMessage.getData());
            }
        }
    }

    private void displayNotifeeNotification(String title, String body, java.util.Map<String, String> data) {
        try {
            NotificationManager manager = NotificationManager.getInstance(this);
            manager.cancelAll();
            
            Notification notification = new Notification.Builder(this, "default_channel")
                .setPriority(AndroidNotification.PRIORITY_HIGH)
                .setSmallIcon("@mipmap/ic_launcher")
                .setContentTitle(title)
                .setContentText(body)
                .setAutoCancel(true)
                .build();
                
            manager.notify(1, notification);
        } catch (Exception e) {
            Log.e(TAG, "Error displaying notification", e);
        }
    }

    @Override
    public void onNewToken(String token) {
        super.onNewToken(token);
        Log.d(TAG, "Refreshed token: " + token);
        
        // Send token to your server if needed
        sendRegistrationToServer(token);
    }

    private void sendRegistrationToServer(String token) {
        // Implement this method to send token to your app server
        Log.d(TAG, "Sending FCM token to server: " + token);
    }
}
```

### 7. Update MainApplication.java
Open `android/app/src/main/java/com/company/appname/MainApplication.java`:

```java
package com.company.appname;

import android.app.Application;
import com.facebook.react.PackageList;
import com.facebook.react.ReactApplication;
import com.facebook.react.ReactNativeHost;
import com.facebook.react.ReactPackage;
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint;
import com.facebook.react.defaults.DefaultReactNativeHost;
import com.facebook.soloader.SoLoader;
import java.util.List;
import io.invertase.firebase.app.ReactNativeFirebaseAppPackage; // Add this
import io.invertase.firebase.messaging.ReactNativeFirebaseMessagingPackage; // Add this

public class MainApplication extends Application implements ReactApplication {

  private final ReactNativeHost mReactNativeHost =
      new DefaultReactNativeHost(this) {
        @Override
        public boolean getUseDeveloperSupport() {
          return BuildConfig.DEBUG;
        }

        @Override
        protected List<ReactPackage> getPackages() {
          @SuppressWarnings("UnnecessaryLocalVariable")
          List<ReactPackage> packages = new PackageList(this).getPackages();
          
          // Add these packages for Firebase
          packages.add(new ReactNativeFirebaseAppPackage());
          packages.add(new ReactNativeFirebaseMessagingPackage());
          
          return packages;
        }

        @Override
        protected String getJSMainModuleName() {
          return "index";
        }

        @Override
        protected boolean isNewArchEnabled() {
          return BuildConfig.NewArchEnabled;
        }

        @Override
        protected Boolean isHermesEnabled() {
          return BuildConfig.IS_HERMES_ENABLED;
        }
      };

  @Override
  public ReactNativeHost getReactNativeHost() {
    return mReactNativeHost;
  }

  @Override
  public void onCreate() {
    super.onCreate();
    SoLoader.init(this, /* native exopackage */ false);
    if (BuildConfig.NewArchEnabled) {
      DefaultNewArchitectureEntryPoint.init();
    }
  }
}
```

## Build and Test

1. **Clean and rebuild:**
```bash
cd android
./gradlew clean
cd ..
npx expo prebuild --platform android
npx expo run:android
```

2. **Test notifications:**
   - Press "Display Immediate Notification" button
   - Press "Schedule Notification (10s)" button and wait 10 seconds
   - Background the app and test again
   - Kill the app and test FCM remote notifications

## Troubleshooting

### Notification not showing?
1. Check notification permissions on device
2. Verify channel is created (Android 8.0+)
3. Check logcat for errors: `adb logcat | grep -i notifee`

### FCM not working?
1. Verify google-services.json is correct
2. Check package name matches in Firebase Console
3. Ensure google-services.gradle plugin is applied

### Scheduled notifications delayed?
- Android 12+ has strict background restrictions
- Use exact alarm permission for precise timing
- Test with app in foreground first

