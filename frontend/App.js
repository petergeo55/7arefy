// App.js - 7arefy Root Application
import React, { useEffect, useState, useCallback } from 'react';
import { StatusBar, View, I18nManager, useColorScheme } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import Toast from 'react-native-toast-message';
import * as SplashScreen from 'expo-splash-screen';

import { store } from './src/store';
import RootNavigator from './src/navigation/RootNavigator';
import { initializeFirebase } from './src/services/firebase';
import { setupNotifications } from './src/services/notifications';
import { COLORS, useTheme } from './src/utils/theme';

SplashScreen.preventAutoHideAsync();


function AppContent() {
  const [appReady, setAppReady] = useState(false);
  const colorScheme = useColorScheme();

  useEffect(() => {
    async function prepare() {
      try {
        await initializeFirebase();
        await setupNotifications();
      } catch (e) {
        console.warn('App preparation error:', e);
      } finally {
        setAppReady(true);
      }
    }
    prepare();
  }, []);

  const onLayoutRootView = useCallback(async () => {
    if (appReady) await SplashScreen.hideAsync();
  }, [appReady]);

  if (!appReady) return null;

  const statusBarStyle = colorScheme === 'dark' ? 'light-content' : 'dark-content';

  return (
    <View style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <StatusBar barStyle={statusBarStyle} backgroundColor={COLORS.primary} />
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
      <Toast />
    </View>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <AppContent />
      </SafeAreaProvider>
    </Provider>
  );
}
