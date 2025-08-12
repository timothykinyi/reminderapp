// services/notificationService.js
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export async function setupNotifications() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true, // ⚠️ IMPORTANT: Play sound is now handled by the app
      shouldSetBadge: true,
    }),
  });

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('silentReminders', {
      name: 'Silent Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      sound: 'alarm.wav', // ⚠️ IMPORTANT: Set the sound to null to ensure it is silent
      vibrationPattern: [0, 250, 250, 250],
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    });
  }
}

export async function scheduleReminderNotification(reminder) {
  const { status } = await Notifications.getPermissionsAsync();
  let finalStatus = status;

  if (finalStatus !== 'granted') {
    const { status: newStatus } = await Notifications.requestPermissionsAsync();
    finalStatus = newStatus;
  }

  if (finalStatus !== 'granted') {
    console.log('Failed to get permissions for push notifications!');
    return null;
  }

  const triggerDate = new Date(reminder.date);
  
  if (triggerDate <= new Date()) {
    console.log('Cannot schedule notification for a past date.');
    return null;
  }

  try {
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: reminder.title,
        body: reminder.notes,
        sound: "alarm.wav", // ⚠️ IMPORTANT: Set the sound to null
        data: { reminderId: reminder.id, playAlarmSound: true }, // Add a flag to the data payload
      },
      // ⚠️ IMPORTANT: Use the new silent channel
      channelId: 'silentReminders',
      trigger: {
        type: 'date',
        date: triggerDate,
      },
    });
    console.log('Notification scheduled with ID:', notificationId);
    return notificationId;
  } catch (error) {
    console.error('Error scheduling notification:', error);
    return null;
  }
}

export async function cancelReminderNotification(notificationId) {
  try {
    if (notificationId) {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
      console.log('Notification cancelled:', notificationId);
    }
  } catch (error) {
    console.error('Error cancelling notification:', error);
  }
}

export async function cancelAllNotifications() {
  try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    console.log('All notifications cancelled.');
  } catch (error) {
    console.error('Error cancelling all notifications:', error);
  }
}