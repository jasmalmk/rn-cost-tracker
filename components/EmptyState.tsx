import React from 'react';
import { Text, View } from 'react-native';
import { tokens } from '../theme/tokens';

export function EmptyState() {
  return (
    <View style={{ alignItems: 'center', paddingTop: 60 }}>
      <Text style={{ color: tokens.colors.textMuted, fontSize: 16 }}>No entries yet.</Text>
      <Text style={{ color: tokens.colors.textMuted }}>Tap “+ Add” to create one.</Text>
    </View>
  );
}
