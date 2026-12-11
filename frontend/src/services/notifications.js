// src/services/notifications.js
// expo-notifications remote push is NOT supported in Expo Go SDK 53+.
// We use a dynamic import so the native module never initializes in Expo Go.
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from './api';

// Returns true when running inside the Expo Go store client
function isRunningInExpoGo() {
  return Constants.executionEnvironment === 'storeClient';
}

export async function setupNotifications() {
  try {
    if (!Device.isDevice) {
      console.log('[Notifications] Skipped — not a physical device');
      return;
    }

    // Bail out BEFORE importing expo-notifications so its native module
    // never registers the push token listener that crashes Expo Go SDK 53+.
    if (isRunningInExpoGo()) {
      console.log('[Notifications] Skipped — remote push not supported in Expo Go (SDK 53+).');
      return;
    }

    // Dynamically import so the native module only loads in dev/prod builds
    const Notifications = await import('expo-notifications');

    // Configure foreground notification handling
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('[Notifications] Permission denied');
      return;
    }

    // Get Expo push token
    let token;
    try {
      token = (await Notifications.getExpoPushTokenAsync()).data;
    } catch (err) {
      console.log('[Notifications] Skipped — could not get push token:', err.message);
      return;
    }

    // Store token and sync to backend
    await AsyncStorage.setItem('push_token', token);
    try {
      await api.put('/auth/fcm-token', { fcm_token: token });
    } catch {
      // Token sync will retry on next login
    }

    // Android notification channels
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: '7arefy',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#D85A30',
      });

      await Notifications.setNotificationChannelAsync('messages', {
        name: 'Messages',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 150],
      });

      await Notifications.setNotificationChannelAsync('bookings', {
        name: 'Booking Updates',
        importance: Notifications.AndroidImportance.HIGH,
      });
    }

    return token;
  } catch (err) {
    // Catch-all so a notification failure never crashes the app
    console.log('[Notifications] Setup failed gracefully:', err.message);
  }
}
