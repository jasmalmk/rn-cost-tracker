import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';

import { boot } from '../lib/boot';
import { tokens } from '../theme/tokens';

function LoadingSerene() {
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: tokens.colors.bg,
      }}
    >
      <ActivityIndicator size="small" color={tokens.colors.primary} />
      <Text style={{ marginTop: 12, color: tokens.colors.textMuted }}>Loading...</Text>
    </View>
  );
}

export default function Layout() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    const prepare = async () => {
      try {
        await boot();
      } catch (error) {
        console.warn('Boot sequence failed', error);
      } finally {
        if (mounted) {
          setReady(true);
        }
        try {
          await SplashScreen.hideAsync();
        } catch (error) {
          console.warn('SplashScreen.hideAsync() failed', error);
        }
      }
    };

    prepare();

    return () => {
      mounted = false;
    };
  }, []);

  const content = ready ? (
    <Stack screenOptions={{ headerShadowVisible: false, headerTitleAlign: 'center' }}>
      <Stack.Screen name="index" options={{ title: 'Cost Tracker' }} />
      <Stack.Screen name="edit" options={{ title: 'Add / Edit Entry' }} />
      <Stack.Screen name="types" options={{ title: 'Manage Types' }} />
      <Stack.Screen name="summary" options={{ title: 'Monthly Summary' }} />
    </Stack>
  ) : (
    <LoadingSerene />
  );

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1, backgroundColor: tokens.colors.bg }}>
        <StatusBar style="dark" />
        {content}
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}
