import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { CostEntry } from '../types';
import { tokens } from '../theme/tokens';

export function CostItemCard({ item, onPress }: { item: CostEntry; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={{
      backgroundColor: 'white',
      borderRadius: 12,
      padding: 14,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: tokens.colors.border,
    }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <View style={{ flex: 1, paddingRight: 8 }}>
          <Text style={{ fontSize: 16, fontWeight: '700' }}>{item.type}</Text>
          <Text style={{ color: tokens.colors.textMuted }}>{item.date}</Text>
          {!!item.description && <Text style={{ marginTop: 4 }}>{item.description}</Text>}
        </View>
        <Text style={{ fontSize: 18, fontWeight: '800' }}>{Number(item.amount).toLocaleString()}</Text>
      </View>
    </Pressable>
  );
}
