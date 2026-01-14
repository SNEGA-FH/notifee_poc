import notifee, { AndroidImportance, AuthorizationStatus, EventType, TriggerType } from '@notifee/react-native';
import firebase from '@react-native-firebase/app';
import messaging from '@react-native-firebase/messaging';
import { Platform } from 'react-native';

// Notification configuration interface
export interface NotificationConfig {
  title: string;
  body: string;
  data?: Record<string, string>;
  channelId?: string;
  scheduledTime?: Date;
  repeatInterval?: 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year';
  repeatCount?: number;
}

// Default notification channel ID
const DEFAULT_CHANNEL_ID = 'default_channel';

/**
 * Check if Firebase is initialized
 */
function checkFirebaseInitialized(): boolean {
  try {
    if (firebase.apps && firebase.apps.length > 0) {
      console.log('Firebase app already initialized');
      return true;
    }
    console.log('Firebase not yet initialized');
    return false;
  } catch (error) {
    console.error('Error checking Firebase status:', error);
    return false;
  }
}

/**
 * Initialize Notifee and request notification permissions
 */
export async function initializeNotifications(): Promise<boolean> {
  try {
    // Check Firebase initialization first
    checkFirebaseInitialized();
    
    // Request permissions for both iOS and Android
    const settings = await notifee.requestPermission();
    
    const hasPermission = 
      settings.authorizationStatus === AuthorizationStatus.AUTHORIZED || 
      settings.authorizationStatus === AuthorizationStatus.PROVISIONAL;

    if (hasPermission) {
      // Create default notification channel for Android
      if (Platform.OS === 'android') {
        await createNotificationChannel();
      }
      
      // Initialize FCM for remote notifications
      await initializeFCM();
      
      // Set up notification event listeners
      setupNotificationListeners();
      
      console.log('Notifications initialized successfully');
      return true;
    } else {
      console.log('Notification permission denied');
      return false;
    }
  } catch (error) {
    console.error('Error initializing notifications:', error);
    return false;
  }
}

/**
 * Create default notification channel for Android
 */
export async function createNotificationChannel(): Promise<string> {
  const channelId = await notifee.createChannel({
    id: DEFAULT_CHANNEL_ID,
    name: 'Default Notifications',
    importance: AndroidImportance.HIGH,
    description: 'Default notification channel for all app notifications',
    lights: true,
    lightColor: '#FF6B35',
    vibration: true,
    vibrationPattern: [300, 500, 300, 500],
    bypassDnd: true,
    groupId: 'default_group',
    sound: 'default',
  });

  return channelId;
}

/**
 * Initialize Firebase Cloud Messaging
 */
async function initializeFCM(): Promise<void> {
  try {
    // Register FCM device token
    const fcmToken = await messaging().getToken();
    console.log('FCM Token:', fcmToken);
    
    // Handle FCM messages in quit state (background/terminated)
    messaging().setBackgroundMessageHandler(async remoteMessage => {
      console.log('Background message handled:', remoteMessage);
      // Display notification using Notifee
      await displayNotificationFromRemoteMessage(remoteMessage);
    });
    
    // Handle notification when app is in foreground
    messaging().onMessage(async remoteMessage => {
      console.log('Foreground message received:', remoteMessage);
      // Display notification using Notifee
      await displayNotificationFromRemoteMessage(remoteMessage);
    });
    
    // Handle notification when app was opened from background
    messaging().onNotificationOpenedApp(async remoteMessage => {
      console.log('Notification opened app:', remoteMessage);
      await handleNotificationPress(remoteMessage);
    });
    
    // Handle notification when app was opened from quit state
    const initialNotification = await messaging().getInitialNotification();
    if (initialNotification) {
      console.log('Initial notification (quit state):', initialNotification);
      await handleNotificationPress(initialNotification);
    }
  } catch (error) {
    console.error('Error initializing FCM:', error);
  }
}

/**
 * Display notification from FCM remote message
 */
async function displayNotificationFromRemoteMessage(remoteMessage: any): Promise<void> {
  const { notification, data } = remoteMessage;
  
  await notifee.displayNotification({
    title: notification?.title || 'Notification',
    body: notification?.body || '',
    data: data || {},
    android: {
      channelId: DEFAULT_CHANNEL_ID,
      importance: AndroidImportance.HIGH,
      pressAction: {
        id: 'default',
        launchActivity: 'default',
      },
      showTimestamp: true,
    },
    ios: {
      critical: false,
      sound: 'default',
    },
  });
}

/**
 * Handle notification press action
 */
async function handleNotificationPress(remoteMessage: any): Promise<void> {
  const { data } = remoteMessage;
  // Handle navigation or action based on notification data
  console.log('Notification pressed with data:', data);
}

/**
 * Set up Notifee event listeners for all states
 */
function setupNotificationListeners(): void {
  // Foreground event listener
  notifee.onForegroundEvent(({ type, detail }) => {
    console.log('Foreground event:', type, detail);
    
    switch (type) {
      case EventType.DELIVERED:
        console.log('Notification delivered:', detail.notification);
        break;
      case EventType.PRESS:
        console.log('Notification pressed:', detail.notification);
        handleNotificationPress(detail.notification);
        break;
      case EventType.DISMISSED:
        console.log('Notification dismissed:', detail.notification);
        break;
      case EventType.ACTION_PRESS:
        console.log('Action pressed:', detail);
        break;
    }
  });

  // Background event listener
  notifee.onBackgroundEvent(async ({ type, detail }) => {
    console.log('Background event:', type, detail);
    
    switch (type) {
      case EventType.PRESS:
        console.log('Background notification pressed:', detail.notification);
        await handleNotificationPress(detail.notification);
        break;
      case EventType.ACTION_PRESS:
        console.log('Background action pressed:', detail);
        break;
    }
  });
}

/**
 * Display a local notification immediately
 */
export async function displayNotification(config: NotificationConfig): Promise<string | undefined> {
  try {
    const { title, body, data, channelId = DEFAULT_CHANNEL_ID } = config;
    
    const notificationId = await notifee.displayNotification({
      title,
      body,
      data: data || {},
      android: {
        channelId,
        importance: AndroidImportance.HIGH,
        pressAction: {
          id: 'default',
          launchActivity: 'default',
        },
        showTimestamp: true,
        timestamp: Date.now(),
      },
      ios: {
        critical: false,
        sound: 'default',
      },
    });

    return notificationId;
  } catch (error) {
    console.error('Error displaying notification:', error);
    return undefined;
  }
}

/**
 * Schedule a local notification
 */
export async function scheduleNotification(config: NotificationConfig): Promise<string | undefined> {
  try {
    const { title, body, data, channelId = DEFAULT_CHANNEL_ID, scheduledTime } = config;
    
    if (!scheduledTime) {
      throw new Error('Scheduled time is required for scheduled notifications');
    }

    const trigger: any = {
      type: TriggerType.TIMESTAMP,
      timestamp: scheduledTime.getTime(),
      repeatInterval: config.repeatInterval,
    };

    const notificationId = await notifee.createTriggerNotification(
      {
        title,
        body,
        data: data || {},
        android: {
          channelId,
          importance: AndroidImportance.HIGH,
          pressAction: {
            id: 'default',
            launchActivity: 'default',
          },
          showTimestamp: true,
        },
        ios: {
          critical: false,
          sound: 'default',
        },
      },
      trigger
    );

    return notificationId;
  } catch (error) {
    console.error('Error scheduling notification:', error);
    return undefined;
  }
}

/**
 * Schedule a notification to appear after 10 seconds
 */
export async function scheduleNotificationAfter10Seconds(
  title: string, 
  body: string, 
  data?: Record<string, string>
): Promise<string | undefined> {
  const scheduledTime = new Date();
  scheduledTime.setSeconds(scheduledTime.getSeconds() + 10);
  
  return scheduleNotification({
    title,
    body,
    data,
    scheduledTime,
    repeatInterval: undefined,
  });
}

/**
 * Cancel a scheduled notification
 */
export async function cancelNotification(notificationId: string): Promise<void> {
  try {
    await notifee.cancelNotification(notificationId);
    console.log(`Notification ${notificationId} cancelled`);
  } catch (error) {
    console.error('Error cancelling notification:', error);
  }
}

/**
 * Cancel all notifications
 */
export async function cancelAllNotifications(): Promise<void> {
  try {
    await notifee.cancelAllNotifications();
    console.log('All notifications cancelled');
  } catch (error) {
    console.error('Error cancelling all notifications:', error);
  }
}

/**
 * Get all displayed notifications
 */
export async function getDisplayedNotifications(): Promise<any[]> {
  try {
    const notifications = await notifee.getDisplayedNotifications();
    return notifications;
  } catch (error) {
    console.error('Error getting displayed notifications:', error);
    return [];
  }
}

/**
 * Get FCM device token for remote notifications
 */
export async function getFCMToken(): Promise<string | null> {
  try {
    const token = await messaging().getToken();
    return token;
  } catch (error) {
    console.error('Error getting FCM token:', error);
    return null;
  }
}

/**
 * Get notification settings
 */
export async function getNotificationSettings(): Promise<AuthorizationStatus> {
  try {
    const settings = await notifee.getNotificationSettings();
    return settings.authorizationStatus;
  } catch (error) {
    console.error('Error getting notification settings:', error);
    return AuthorizationStatus.DENIED;
  }
}

/**
 * Open notification settings
 */
export async function openNotificationSettings(): Promise<void> {
  try {
    await notifee.openNotificationSettings();
  } catch (error) {
    console.error('Error opening notification settings:', error);
  }
}

/**
 * Display notification with actions (for interactive notifications)
 */
export async function displayNotificationWithActions(config: NotificationConfig): Promise<string | undefined> {
  try {
    const { title, body, data, channelId = DEFAULT_CHANNEL_ID } = config;
    
    const notificationId = await notifee.displayNotification({
      title,
      body,
      data: data || {},
      android: {
        channelId,
        importance: AndroidImportance.HIGH,
        pressAction: {
          id: 'default',
          launchActivity: 'default',
        },
        showTimestamp: true,
        actions: [
          {
            title: 'Open',
            icon: 'ic_stat_default',
            pressAction: {
              id: 'open',
            },
          },
          {
            title: 'Dismiss',
            icon: 'ic_stat_default',
            pressAction: {
              id: 'dismiss',
            },
          },
        ],
      },
      ios: {
        critical: false,
        sound: 'default',
      },
    });

    return notificationId;
  } catch (error) {
    console.error('Error displaying notification with actions:', error);
    return undefined;
  }
}

export default {
  initializeNotifications,
  displayNotification,
  scheduleNotification,
  scheduleNotificationAfter10Seconds,
  cancelNotification,
  cancelAllNotifications,
  getDisplayedNotifications,
  getFCMToken,
  getNotificationSettings,
  openNotificationSettings,
  displayNotificationWithActions,
  createNotificationChannel,
};

