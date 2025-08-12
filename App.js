// App.js
import 'react-native-get-random-values';
import React, { useEffect, useRef, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import * as Notifications from 'expo-notifications';
import AppNavigator from './navigation/AppNavigator';
import { setupNotifications } from './services/notificationService';
import { registerBackgroundFetchAsync } from './services/BackgroundScheduler';
import { ThemeProvider } from './constants/ThemeContext';
import { AlarmSoundProvider, useAlarmSound } from './constants/AlarmSoundContext';

function MainApp() {
  const navigationRef = useRef();

  useEffect(() => {
    registerBackgroundFetchAsync();
    setupNotifications();
    
    const responseListener = Notifications.addNotificationResponseReceivedListener(response => {
      const { reminderId, notificationId } = response.notification.request.content.data;
      
      // ⚠️ IMPORTANT: Dismiss the notification immediately to stop the sound
      if (notificationId) {
        Notifications.dismissNotificationAsync(notificationId);
      }
      
      if (reminderId && navigationRef.current) {
        navigationRef.current.navigate('HomeTab', {
          screen: 'Alarm',
          params: { reminderId },
        });
      }
    });

    return () => {
      responseListener.remove();
    };
  }, []);

  return (
    <NavigationContainer ref={navigationRef}>
      <AppNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <AlarmSoundProvider>
          <MainApp />
        </AlarmSoundProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}