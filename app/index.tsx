import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, SafeAreaView, Text, View, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useCostStore } from '../store/useCostStore';
import { CostItemCard } from '../components/CostItemCard';
import { EmptyState } from '../components/EmptyState';
import { tokens } from '../theme/tokens';

export default function IndexScreen() {
  const router = useRouter();
  const { entries, filterType, setFilterType, clearAll } = useCostStore();
  const [confirming, setConfirming] = useState(false);

  const filtered = useMemo(() => {
    if (filterType === 'All') return entries;
    return entries.filter(e => e.type.toLowerCase() === filterType.toLowerCase());
  }, [entries, filterType]);

  const total = useMemo(
    () => filtered.reduce((acc, cur) => acc + (Number(cur.amount) || 0), 0),
    [filtered]
  );

  const uniqueTypes = useMemo(() => {
    const set = new Set(entries.map(e => e.type.trim()).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [entries]);

  const confirmClearAll = () => {
    if (confirming) return;
    setConfirming(true);
    Alert.alert('Clear all entries?', 'This will delete all saved costs.', [
      { text: 'Cancel', style: 'cancel', onPress: () => setConfirming(false) },
      { text: 'Delete', style: 'destructive', onPress: () => { clearAll(); setConfirming(false); } }
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tokens.colors.bg }}>
      <View style={{ padding: 16, gap: 12 }}>
        <Text style={{ fontSize: 22, fontWeight: '700' }}>Construction Costs</Text>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {uniqueTypes.map(t => (
            <Pressable
              key={t}
              onPress={() => setFilterType(t)}
              style={{
                paddingVertical: 6,
                paddingHorizontal: 12,
                borderRadius: 20,
                backgroundColor: filterType === t ? tokens.colors.primary : tokens.colors.pill,
              }}
            >
              <Text style={{ color: filterType === t ? 'white' : tokens.colors.textMuted }}>{t}</Text>
            </Pressable>
          ))}
          {entries.length > 0 && (
            <Pressable onPress={confirmClearAll} style={{ marginLeft: 'auto' }}>
              <Text style={{ color: tokens.colors.danger, fontWeight: '700' }}>Clear All</Text>
            </Pressable>
          )}
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={{ color: tokens.colors.textMuted }}>Total</Text>
            <Text style={{ fontSize: 22, fontWeight: '800' }}>{total.toLocaleString()}</Text>
          </View>
          <Pressable
            onPress={() => router.push('/edit')}
            style={{ backgroundColor: tokens.colors.primary, padding: 10, borderRadius: 10 }}
          >
            <Text style={{ color: 'white', fontWeight: '700' }}>+ Add</Text>
          </Pressable>
        </View>
      </View>

      <FlatList
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <CostItemCard
            item={item}
            onPress={() => router.push({ pathname: '/edit', params: { id: item.id } })}
          />
        )}
        ListEmptyComponent={<EmptyState />}
      />
    </SafeAreaView>
  );
}
