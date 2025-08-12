// screens/AlarmScreen.js
import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { saveReminder, getReminderById } from '../services/storage';
import { useNavigation } from '@react-navigation/native';
import { cancelReminderNotification, scheduleReminderNotification } from '../services/notificationService';
import { useAlarmSound } from '../constants/AlarmSoundContext';
import { ThemeContext } from '../constants/ThemeContext';
import AppLayout from '../components/AppLayout'; // 👈 Import the new layout component
import moment from 'moment';

const AlarmScreen = ({ route }) => {
  const { theme } = useContext(ThemeContext);
  const [reminder, setReminder] = useState(null);
  const navigation = useNavigation();
  const { reminderId } = route.params;
  const SNOOZE_MINUTES = 10;
  const { stopAlarmSound } = useAlarmSound();

  useEffect(() => {
    const fetchReminder = async () => {
      if (reminderId) {
        const fetchedReminder = await getReminderById(reminderId);
        setReminder(fetchedReminder);
      }
    };
    fetchReminder();
  }, [reminderId]);

  const handleSnooze = async () => {
    if (!reminder) return;
    stopAlarmSound();
    await cancelReminderNotification(reminder.notificationId);
    
    const newDate = moment().add(SNOOZE_MINUTES, 'minutes').toDate();
    const newReminder = { ...reminder, date: newDate.toISOString() };
    const newNotificationId = await scheduleReminderNotification(newReminder);
    newReminder.notificationId = newNotificationId;
    
    await saveReminder(newReminder);
    navigation.goBack();
  };

  const handleComplete = async () => {
    if (!reminder) return;
    stopAlarmSound();
    await cancelReminderNotification(reminder.notificationId);

    if (reminder.repeat === 'Never') {
      const updated = { ...reminder, completed: true };
      await saveReminder(updated);
    } else {
      let nextDate = moment(reminder.date);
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
        default:
          if (reminder.days && reminder.days.length > 0) {
            const currentDay = moment(reminder.date).day();
            const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            const nextDayName = reminder.days.find(day => dayNames.indexOf(day) > currentDay) || reminder.days[0];
            const nextDayIndex = dayNames.indexOf(nextDayName);
            let daysToAdd = (nextDayIndex - currentDay + 7) % 7;
            if (daysToAdd === 0) daysToAdd = 7;
            nextDate = nextDate.add(daysToAdd, 'days');
          }
          break;
      }
      
      const newReminder = { ...reminder, date: nextDate.toISOString(), completed: false };
      const newNotificationId = await scheduleReminderNotification(newReminder);
      newReminder.notificationId = newNotificationId;
      await saveReminder(newReminder);
    }
    
    navigation.goBack();
  };

  if (!reminder) {
    return (
      <AppLayout title="Reminder">
        <View style={[styles.container, { backgroundColor: 'transparent' }]}>
          <Text style={[styles.title, { color: theme.text }]}>Loading...</Text>
        </View>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Reminder">
      <View style={[styles.container, { backgroundColor: 'transparent' }]}>
        <View style={styles.content}>
          <Text style={[styles.header, { color: theme.text }]}>Reminder!</Text>
          <Text style={[styles.title, { color: theme.text }]}>{reminder.title}</Text>
          <Text style={[styles.notes, { color: theme.subText }]}>{reminder.notes}</Text>
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={[styles.button, styles.snoozeButton, { borderColor: theme.accent }]} onPress={handleSnooze}>
              <Text style={[styles.buttonText, { color: theme.accent }]}>Snooze ({SNOOZE_MINUTES} min)</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.button, styles.completeButton, { backgroundColor: theme.primary }]} onPress={handleComplete}>
              <Text style={[styles.buttonText, { color: theme.buttonText }]}>Complete</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </AppLayout>
  );
};

export default AlarmScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    fontSize: 48,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.25)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 5,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 20,
    textAlign: 'center',
  },
  notes: {
    fontSize: 18,
    textAlign: 'center',
    marginTop: 10,
  },
  buttonContainer: {
    width: '100%',
    position: 'absolute',
    bottom: 50,
  },
  button: {
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 15,
  },
  snoozeButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
  },
  completeButton: {
  },
  buttonText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});