import React from 'react';
import { View, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, List, MessageCircle, User } from 'lucide-react-native';

import { DashboardScreen } from '../features/dashboard/DashboardScreen';
import { ListingsScreen } from '../features/listings/ListingsScreen';
import { ProfileScreen } from '../features/profile/ProfileScreen';
import { MessagesNavigator } from './MessagesNavigator';
import { Colors } from '../styles/theme';

const Tab = createBottomTabNavigator();

export function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, focused }) => {
          const size = 22;
          if (route.name === 'Dashboard') return <Home color={color} size={size} strokeWidth={focused ? 2.5 : 1.8} />;
          if (route.name === 'Listings') return <List color={color} size={size} strokeWidth={focused ? 2.5 : 1.8} />;
          if (route.name === 'Messages') return <MessageCircle color={color} size={size} strokeWidth={focused ? 2.5 : 1.8} />;
          if (route.name === 'Profile') return <User color={color} size={size} strokeWidth={focused ? 2.5 : 1.8} />;
          return <View />;
        },
        tabBarActiveTintColor: Colors.forest,
        tabBarInactiveTintColor: Colors.gray400,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginBottom: Platform.OS === 'ios' ? 0 : 4,
        },
        tabBarStyle: {
          backgroundColor: Colors.white,
          borderTopWidth: 1,
          borderTopColor: Colors.gray100,
          height: Platform.OS === 'ios' ? 84 : 64,
          paddingTop: 6,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.06,
          shadowRadius: 12,
          elevation: 16,
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Listings" component={ListingsScreen} />
      <Tab.Screen name="Messages" component={MessagesNavigator} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
