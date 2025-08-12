//services/AlarmService.js
import * as Notifications from 'expo-notifications';
import { Audio } from 'expo-audio';
import { Platform } from 'react-native';

// Set up the notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Create a custom notification channel for Android
if (Platform.OS === 'android') {
  Notifications.setNotificationChannelAsync('alarm-channel', {
    name: 'Alarm Channel',
    importance: Notifications.AndroidImportance.HIGH,
    sound: 'alarm.mp3', 
    vibrationPattern: [0, 250, 250, 250],
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
  });
}

// Function to schedule an alarm
export const scheduleAlarm = async (alarmTime) => {
  // Request notification permissions
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') {
    alert('Failed to get push token for push notification!');
    return;
  }

  // Calculate the time difference
  const now = new Date();
  const timeDifference = alarmTime.getTime() - now.getTime();

  if (timeDifference > 0) {
    // Clear any existing alarms
    await Notifications.cancelAllScheduledNotificationsAsync();

    // Schedule the notification with the custom sound
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Alarm',
        body: 'Time to wake up!',
        sound: 'alarm.mp3', // For iOS and background on Android
        vibrationPattern: [0, 250, 250, 250],
      },
      trigger: {
        seconds: timeDifference / 1000,
      },
    });

    console.log('Alarm scheduled!');
  }
};