import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { CostEntry } from '../types';
import { tokens } from '../theme/tokens';
import { useTypeStore } from '../store/useTypeStore';

export function CostItemCard({ item, onPress }: { item: CostEntry; onPress: () => void }) {
  const typeKey = item.type.trim().toLowerCase();
  const typeColor = useTypeStore((state) => {
    const match = state.types.find((t) => t.name.trim().toLowerCase() === typeKey);
    return match?.color;
  });
  const color = typeColor ?? tokens.colors.border;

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
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
            <View
              style={{
                width: 10,
                height: 10,
                borderRadius: 5,
                marginRight: 6,
                backgroundColor: color,
              }}
            />
            <Text style={{ fontSize: 16, fontWeight: '700' }}>{item.type}</Text>
          </View>
          <Text style={{ color: tokens.colors.textMuted }}>{item.date}</Text>
          {!!item.description && <Text style={{ marginTop: 4 }}>{item.description}</Text>}
        </View>
        <Text style={{ fontSize: 18, fontWeight: '800' }}>{Number(item.amount).toLocaleString()}</Text>
      </View>
    </Pressable>
  );
}
