import notifee, { AndroidImportance, AuthorizationStatus, EventType, TriggerType } from '@notifee/react-native';
import firebase from '@react-native-firebase/app';
import messaging from '@react-native-firebase/messaging';
import { Platform } from 'react-native';

class NotificationService {
  private initialized: boolean = false;
  private channelId: string = 'default_channel';
  private notificationCallback: ((data: any) => void) | null = null;

  async initialize(): Promise<boolean> {
    if (this.initialized) {
      console.log('Notification service already initialized');
      return true;
    }

    try {
      await this.initializeFirebase();
      
      const permissionStatus = await this.requestPermissions();
      
      if (permissionStatus) {
        if (Platform.OS === 'android') {
          this.channelId = await this.createChannel();
        }

        await this.initializeFCM();

        this.setupEventListeners();

        this.initialized = true;
        console.log('Notification service initialized successfully');
        return true;
      }

      console.log('Notification permission denied');
      return false;
    } catch (error) {
      console.error('Error initializing notification service:', error);
      return false;
    }
  }

  private async initializeFirebase(): Promise<void> {
    try {
      if (firebase.apps && firebase.apps.length > 0) {
        console.log('Firebase app already initialized:', firebase.app().name);
      } else {
        console.log('Firebase not yet initialized - will auto-initialize from google-services.json');
      }
    } catch (error) {
      console.error('Error with Firebase:', error);
      throw error; 
    }
  }

  private async requestPermissions(): Promise<boolean> {
    try {
      const settings = await notifee.requestPermission();
      return settings.authorizationStatus === AuthorizationStatus.AUTHORIZED || 
             settings.authorizationStatus === AuthorizationStatus.PROVISIONAL;
    } catch (error) {
      console.error('Error requesting permissions:', error);
      return false;
    }
  }

  private async createChannel(): Promise<string> {
    try {
      const channelId = await notifee.createChannel({
        id: 'default_channel',
        name: 'Default Notifications',
        importance: AndroidImportance.HIGH,
        description: 'Default channel for app notifications',
        lights: true,
        lightColor: '#FF6B35',
        vibration: true,
        vibrationPattern: [300, 500, 300, 500],
        bypassDnd: true,
        sound: 'default',
      });

      return channelId;
    } catch (error) {
      console.error('Error creating notification channel:', error);
      return 'default_channel';
    }
  }

  private async initializeFCM(): Promise<void> {
    try {
      if (firebase.apps && firebase.apps.length > 0) {
        console.log('Firebase app already initialized:', firebase.app().name);
      } else {
        console.log('Firebase not yet initialized - FCM will initialize it automatically');
      }
      
      const token = await messaging().getToken();
      console.log('FCM Token:', token);

      messaging().setBackgroundMessageHandler(async (message) => {
        console.log('Background message received:', message);
        await this.displayFCMNotification(message);
      });

      messaging().onMessage(async (message) => {
        console.log('Foreground message received:', message);
        await this.displayFCMNotification(message);
      });

      messaging().onNotificationOpenedApp((message) => {
        console.log('Notification opened from background:', message);
        this.handleNotificationOpened(message);
      });

      const initialMessage = await messaging().getInitialNotification();
      if (initialMessage) {
        console.log('App opened from quit state notification:', initialMessage);
        this.handleNotificationOpened(initialMessage);
      }
    } catch (error) {
      console.error('Error initializing FCM:', error);
    }
  }

  private async displayFCMNotification(message: any): Promise<void> {
    const { notification, data } = message;

    await notifee.displayNotification({
      title: notification?.title || 'New Notification',
      body: notification?.body || '',
      data: data || {},
      android: {
        channelId: this.channelId,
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
  }

  private handleNotificationOpened(message: any): void {
    if (this.notificationCallback && message.data) {
      this.notificationCallback(message.data);
    }
  }

  private setupEventListeners(): void {
    notifee.onForegroundEvent(({ type, detail }) => {
      console.log('Foreground event:', type);
      
      switch (type) {
        case EventType.PRESS:
          console.log('Notification pressed:', detail.notification?.id);
          if (detail.notification?.data && this.notificationCallback) {
            this.notificationCallback(detail.notification.data);
          }
          break;
        case EventType.ACTION_PRESS:
          console.log('Action pressed');
          break;
        case EventType.DELIVERED:
          console.log('Notification delivered:', detail.notification?.id);
          break;
        case EventType.DISMISSED:
          console.log('Notification dismissed:', detail.notification?.id);
          break;
      }
    });

    notifee.onBackgroundEvent(async ({ type, detail }) => {
      console.log('Background event:', type);
      
      switch (type) {
        case EventType.PRESS:
          console.log('Background notification pressed:', detail.notification?.id);
          if (detail.notification?.data && this.notificationCallback) {
            this.notificationCallback(detail.notification.data);
          }
          break;
        case EventType.ACTION_PRESS:
          console.log('Background action pressed');
          break;
      }
    });
  }

  async showNotification(
    title: string, 
    body: string, 
    data?: Record<string, string>
  ): Promise<string | undefined> {
    try {
      return await notifee.displayNotification({
        title,
        body,
        data: data || {},
        android: {
          channelId: this.channelId,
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
    } catch (error) {
      console.error('Error showing notification:', error);
      return undefined;
    }
  }

  async scheduleNotification(
    title: string, 
    body: string, 
    milliseconds: number = 10000,
    data?: Record<string, string>
  ): Promise<string | undefined> {
    try {
      const triggerTimestamp = Date.now() + milliseconds;

      return await notifee.createTriggerNotification(
        {
          title,
          body,
          data: data || {},
          android: {
            channelId: this.channelId,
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
        {
          type: TriggerType.TIMESTAMP,
          timestamp: triggerTimestamp,
        }
      );
    } catch (error) {
      console.error('Error scheduling notification:', error);
      return undefined;
    }
  }

  /**
   * Schedule notification after exactly 10 seconds (10000ms)
   */
  async scheduleNotificationAfter10Seconds(
    title: string, 
    body: string, 
    data?: Record<string, string>
  ): Promise<string | undefined> {
    return this.scheduleNotification(title, body, 10000, data);
  }

  async cancelNotification(notificationId: string): Promise<void> {
    try {
      await notifee.cancelNotification(notificationId);
    } catch (error) {
      console.error('Error cancelling notification:', error);
    }
  }
  async cancelAllNotifications(): Promise<void> {
    try {
      await notifee.cancelAllNotifications();
    } catch (error) {
      console.error('Error cancelling all notifications:', error);
    }
  }

  async getFCMToken(): Promise<string | null> {
    try {
      return await messaging().getToken();
    } catch (error) {
      console.error('Error getting FCM token:', error);
      return null;
    }
  }

  setNotificationCallback(callback: (data: any) => void): void {
    this.notificationCallback = callback;
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  async getSettings(): Promise<any> {
    try {
      return await notifee.getNotificationSettings();
    } catch (error) {
      console.error('Error getting notification settings:', error);
      return null;
    }
  }

  async openSettings(): Promise<void> {
    try {
      await notifee.openNotificationSettings();
    } catch (error) {
      console.error('Error opening notification settings:', error);
    }
  }
}
export const notificationService = new NotificationService();
export default notificationService;

