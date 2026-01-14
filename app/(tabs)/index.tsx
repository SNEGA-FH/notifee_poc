import { Image } from 'expo-image';
import { Alert, StyleSheet, Text, TouchableOpacity } from 'react-native';

import { HelloWave } from '@/components/hello-wave';
import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { notificationService } from '@/services/notification-service';
import { Link } from 'expo-router';

export default function HomeScreen() {
  // Button 1: Display immediate notification
  const handleDisplayNotification = async () => {
    try {
      const notificationId = await notificationService.showNotification(
        'Immediate Notification',
        'This is a local notification displayed immediately!'
      );
      
      if (notificationId) {
        Alert.alert(
          'Success',
          `Notification displayed with ID: ${notificationId}`
        );
      } else {
        Alert.alert('Error', 'Failed to display notification');
      }
    } catch (error) {
      Alert.alert('Error', 'An error occurred while displaying the notification');
      console.error('Error displaying notification:', error);
    }
  };

  // Button 2: Schedule notification after 10 seconds
  const handleScheduleNotification = async () => {
    try {
      const notificationId = await notificationService.scheduleNotificationAfter10Seconds(
        'Scheduled Notification',
        'This notification was scheduled to appear after 10 seconds!'
      );
      
      if (notificationId) {
        Alert.alert(
          'Success',
          'Notification scheduled to appear in 10 seconds!'
        );
      } else {
        Alert.alert('Error', 'Failed to schedule notification');
      }
    } catch (error) {
      Alert.alert('Error', 'An error occurred while scheduling the notification');
      console.error('Error scheduling notification:', error);
    }
  };

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}
      headerImage={
        <Image
          source={require('@/assets/images/partial-react-logo.png')}
          style={styles.reactLogo}
        />
      }>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Welcome!</ThemedText>
        <HelloWave />
      </ThemedView>
      
      {/* Notification Section */}
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Notifee Notifications</ThemedText>
        <ThemedText>
          Test local and scheduled notifications with Notifee + FCM
        </ThemedText>
      </ThemedView>

      {/* Button 1: Display Immediate Notification */}
      <ThemedView style={styles.buttonContainer}>
        <TouchableOpacity 
          style={[styles.button, styles.primaryButton]} 
          onPress={handleDisplayNotification}
          activeOpacity={0.7}
        >
          <Text style={styles.buttonText}>📬 Display Immediate Notification</Text>
        </TouchableOpacity>
        <ThemedText style={styles.buttonDescription}>
          Shows a notification right away when pressed
        </ThemedText>
      </ThemedView>

      {/* Button 2: Schedule Notification After 10 Seconds */}
      <ThemedView style={styles.buttonContainer}>
        <TouchableOpacity 
          style={[styles.button, styles.secondaryButton]} 
          onPress={handleScheduleNotification}
          activeOpacity={0.7}
        >
          <Text style={styles.buttonText}>⏰ Schedule Notification (10s)</Text>
        </TouchableOpacity>
        <ThemedText style={styles.buttonDescription}>
          Shows a notification after 10 seconds delay
        </ThemedText>
      </ThemedView>

      <ThemedView style={styles.stepContainer}>
        <Link href="/modal">
          <Link.Trigger>
            <ThemedText type="subtitle">Step 2: Explore</ThemedText>
          </Link.Trigger>
          <Link.Preview />
          <Link.Menu>
            <Link.MenuAction title="Action" icon="cube" onPress={() => alert('Action pressed')} />
            <Link.MenuAction
              title="Share"
              icon="square.and.arrow.up"
              onPress={() => alert('Share pressed')}
            />
            <Link.Menu title="More" icon="ellipsis">
              <Link.MenuAction
                title="Delete"
                icon="trash"
                destructive
                onPress={() => alert('Delete pressed')}
              />
            </Link.Menu>
          </Link.Menu>
        </Link>

        <ThemedText>
          {`Tap the Explore tab to learn more about what's included in this starter app.`}
        </ThemedText>
      </ThemedView>
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Step 3: Get a fresh start</ThemedText>
        <ThemedText>
          {`When you're ready, run `}
          <ThemedText type="defaultSemiBold">npm run reset-project</ThemedText> to get a fresh{' '}
          <ThemedText type="defaultSemiBold">app</ThemedText> directory. This will move the current{' '}
          <ThemedText type="defaultSemiBold">app</ThemedText> to{' '}
          <ThemedText type="defaultSemiBold">app-example</ThemedText>.
        </ThemedText>
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepContainer: {
    gap: 8,
    marginBottom: 8,
  },
  reactLogo: {
    height: 178,
    width: 290,
    bottom: 0,
    left: 0,
    position: 'absolute',
  },
  buttonContainer: {
    marginVertical: 8,
    gap: 8,
  },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  primaryButton: {
    backgroundColor: '#007AFF',
  },
  secondaryButton: {
    backgroundColor: '#34C759',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  buttonDescription: {
    fontSize: 12,
    opacity: 0.8,
    textAlign: 'center',
    marginTop: 4,
  },
});
