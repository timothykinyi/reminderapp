// services/BackgroundScheduler.js
import * as TaskManager from 'expo-task-manager';
import * as BackgroundFetch from 'expo-background-fetch';
import * as Notifications from 'expo-notifications';
import { getAllReminders, saveReminder } from './storage';
import moment from 'moment';

const BACKGROUND_FETCH_TASK = 'background-reminder-scheduler';

// This is the function that will be executed in the background
TaskManager.defineTask(BACKGROUND_FETCH_TASK, async () => {
  try {
    const allReminders = await getAllReminders();
    const today = moment().startOf('day');

    for (const reminder of allReminders) {
      if (reminder.repeat !== 'Never') {
        let nextDate = moment(reminder.date);
        let shouldSchedule = false;

        // Check if the reminder is due today and not yet completed
        if (moment(reminder.date).isSame(today, 'day') && !reminder.completed) {
          shouldSchedule = true;
        }

        if (reminder.completed) {
          // If a reminder was completed, schedule the next one
          switch (reminder.repeat) {
            case 'Daily':
              nextDate = nextDate.add(1, 'days');
              break;
            case 'Weekly':
              nextDate = nextDate.add(7, 'days');
              break;
            case 'Monthly':
              nextDate = nextDate.add(1, 'months');
              break;
            // Add other repeat types if needed
          }
          const newReminder = { ...reminder, date: nextDate.toISOString(), completed: false };
          const newNotificationId = await Notifications.scheduleNotificationAsync({
            content: {
              title: newReminder.title,
              body: newReminder.notes,
              sound: null,
              data: { reminderId: newReminder.id, playAlarmSound: true },
            },
            channelId: 'silentReminders',
            trigger: {
              date: nextDate.toDate(),
            },
          });
          newReminder.notificationId = newNotificationId;
          await saveReminder(newReminder);
        } else if (shouldSchedule) {
          // If a repeating reminder was missed, we still want to schedule the next one
          const newNotificationId = await Notifications.scheduleNotificationAsync({
            content: {
              title: reminder.title,
              body: reminder.notes,
              sound: null,
              data: { reminderId: reminder.id, playAlarmSound: true },
            },
            channelId: 'silentReminders',
            trigger: {
              date: moment(reminder.date).add(1, 'days').toDate(), // Schedule for next day
            },
          });
          reminder.notificationId = newNotificationId;
          await saveReminder(reminder);
        }
      }
    }

    return BackgroundFetch.BackgroundFetchResult.NewData;
  } catch (error) {
    console.error('Background task failed:', error);
    return BackgroundFetch.BackgroundFetchResult.Failed;
  }
});

// A function to register the background task with the OS
export async function registerBackgroundFetchAsync() {
  const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_FETCH_TASK);
  if (isRegistered) {
    console.log('Background task is already registered.');
    return;
  }

  await BackgroundFetch.registerTaskAsync(BACKGROUND_FETCH_TASK, {
    minimumInterval: 60 * 60 * 24, // Check once every 24 hours
    stopOnTerminate: false,
    startOnBoot: true,
  });
  console.log('Background task registered!');
}

// A function to unregister the task if needed
export async function unregisterBackgroundFetchAsync() {
  const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_FETCH_TASK);
  if (isRegistered) {
    await BackgroundFetch.unregisterTaskAsync(BACKGROUND_FETCH_TASK);
    console.log('Background task unregistered!');
  }
}