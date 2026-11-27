import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Theme } from '@/constants/theme';

function AppNavigator() {
  const insets = useSafeAreaInsets();

  return (
    <>
      <StatusBar style="light" />

      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: Theme.colors.primary,
          tabBarInactiveTintColor: Theme.colors.textMuted,
          tabBarStyle: {
            backgroundColor: Theme.colors.surface,
            borderTopColor: Theme.colors.border,
            borderTopWidth: 1,
            height: 60 + insets.bottom,
            paddingBottom: insets.bottom + 8,
            paddingTop: 8,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '600',
          },
          sceneStyle: {
            backgroundColor: Theme.colors.background,
          },
        }}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Dashboard',
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="pie-chart-outline"
                size={size}
                color={typeof color === 'string' ? color : Theme.colors.textMuted}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="movimentacoes"
          options={{
            title: 'Movimentações',
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="swap-vertical-outline"
                size={size}
                color={typeof color === 'string' ? color : Theme.colors.textMuted}
              />
            ),
          }}
        />
      </Tabs>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppNavigator />
    </SafeAreaProvider>
  );
}
