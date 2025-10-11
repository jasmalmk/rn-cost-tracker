import 'react-native-gesture-handler'; 
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function Layout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShadowVisible: false, headerTitleAlign: 'center' }}>
        <Stack.Screen name="index" options={{ title: 'Cost Tracker' }} />
        <Stack.Screen name="edit" options={{ title: 'Add / Edit Entry' }} />
      </Stack>
    </GestureHandlerRootView>
  );
}
