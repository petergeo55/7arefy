// src/navigation/CustomerNavigator.js
import React from 'react';
import { View, Text, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useSelector } from 'react-redux';

import HomeScreen from '../screens/Customer/HomeScreen';
import SearchScreen from '../screens/Customer/SearchScreen';
import BookingsScreen from '../screens/Customer/BookingsScreen';
import ChatListScreen from '../screens/Shared/ChatListScreen';
import ProfileScreen from '../screens/Customer/ProfileScreen';
import WorkerProfileScreen from '../screens/Customer/WorkerProfileScreen';
import BookingFormScreen from '../screens/Customer/BookingFormScreen';
import BookingDetailScreen from '../screens/Customer/BookingDetailScreen';
import ChatScreen from '../screens/Shared/ChatScreen';
import NotificationsScreen from '../screens/Shared/NotificationsScreen';
import ReviewScreen from '../screens/Customer/ReviewScreen';
import MapSearchScreen from '../screens/Customer/MapSearchScreen';

import { COLORS, SIZES } from '../constants/theme';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// ─── Tab Icons ────────────────────────────────────────────────────
const TAB_ICONS = {
  Home: ['home', 'home-outline'],
  Search: ['search', 'search-outline'],
  Bookings: ['calendar', 'calendar-outline'],
  Chat: ['chatbubbles', 'chatbubbles-outline'],
  Profile: ['person', 'person-outline'],
};

function TabBarIcon({ routeName, focused, color }) {
  const [active, inactive] = TAB_ICONS[routeName] || ['ellipse', 'ellipse-outline'];
  return <Ionicons name={focused ? active : inactive} size={22} color={color} />;
}

// Custom badge for unread chat count
function ChatIcon({ focused, color }) {
  const unread = useSelector((s) => s.chat.totalUnread);
  return (
    <View>
      <Ionicons name={focused ? 'chatbubbles' : 'chatbubbles-outline'} size={22} color={color} />
      {unread > 0 && (
        <View style={{
          position: 'absolute', top: -4, right: -6,
          backgroundColor: COLORS.error, borderRadius: 10,
          minWidth: 16, height: 16, alignItems: 'center', justifyContent: 'center',
          paddingHorizontal: 3,
        }}>
          <Text style={{ color: '#fff', fontSize: 9, fontWeight: '700' }}>
            {unread > 99 ? '99+' : unread}
          </Text>
        </View>
      )}
    </View>
  );
}

// ─── Home Stack ───────────────────────────────────────────────────
function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeMain" component={HomeScreen} />
      <Stack.Screen name="WorkerProfile" component={WorkerProfileScreen} options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="BookingForm" component={BookingFormScreen} options={{ animation: 'slide_from_bottom', presentation: 'modal' }} />
      <Stack.Screen name="BookingDetail" component={BookingDetailScreen} />
      <Stack.Screen name="MapSearch" component={MapSearchScreen} />
      <Stack.Screen name="Chat" component={ChatScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="Review" component={ReviewScreen} options={{ presentation: 'modal' }} />
    </Stack.Navigator>
  );
}

// ─── Search Stack ─────────────────────────────────────────────────
function SearchStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="SearchMain" component={SearchScreen} />
      <Stack.Screen name="WorkerProfile" component={WorkerProfileScreen} />
      <Stack.Screen name="BookingForm" component={BookingFormScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="Chat" component={ChatScreen} />
    </Stack.Navigator>
  );
}

// ─── Bookings Stack ───────────────────────────────────────────────
function BookingsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="BookingsList" component={BookingsScreen} />
      <Stack.Screen name="BookingDetail" component={BookingDetailScreen} />
      <Stack.Screen name="Review" component={ReviewScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="Chat" component={ChatScreen} />
    </Stack.Navigator>
  );
}

// ─── Chat Stack ───────────────────────────────────────────────────
function ChatStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ChatList" component={ChatListScreen} />
      <Stack.Screen name="Chat" component={ChatScreen} />
    </Stack.Navigator>
  );
}

// ─── Profile Stack ────────────────────────────────────────────────
function ProfileStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ProfileMain" component={ProfileScreen} />
    </Stack.Navigator>
  );
}

// ─── Main Tab Navigator ───────────────────────────────────────────
export default function CustomerNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color }) =>
          route.name === 'ChatTab'
            ? <ChatIcon focused={focused} color={color} />
            : <TabBarIcon routeName={route.name} focused={focused} color={color} />,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.gray400,
        tabBarStyle: {
          height: Platform.OS === 'ios' ? 80 : 60,
          paddingBottom: Platform.OS === 'ios' ? 20 : 8,
          paddingTop: 8,
          borderTopWidth: 0.5,
          borderTopColor: COLORS.border,
          backgroundColor: COLORS.surface,
          elevation: 8,
          shadowOpacity: 0.06,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500', marginTop: -2 },
      })}
    >
      <Tab.Screen name="Home" component={HomeStack} options={{ tabBarLabel: 'الرئيسية' }} />
      <Tab.Screen name="Search" component={SearchStack} options={{ tabBarLabel: 'بحث' }} />
      <Tab.Screen name="Bookings" component={BookingsStack} options={{ tabBarLabel: 'حجوزاتي' }} />
      <Tab.Screen name="ChatTab" component={ChatStack} options={{ tabBarLabel: 'رسائل' }} />
      <Tab.Screen name="Profile" component={ProfileStack} options={{ tabBarLabel: 'حسابي' }} />
    </Tab.Navigator>
  );
}
