import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useCostStore } from '../store/useCostStore';
import { useTypeStore } from '../store/useTypeStore';
import { CostItemCard } from '../components/CostItemCard';
import { EmptyState } from '../components/EmptyState';
import { tokens } from '../theme/tokens';
import { inRange, isISODate } from '../lib/date';

export default function IndexScreen() {
  const router = useRouter();
  const { entries, filterType, setFilterType, clearAll } = useCostStore();
  const types = useTypeStore((state) => state.types);

  // NEW: search + date range
  const [q, setQ] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [confirming, setConfirming] = useState(false);

  const typeFilters = useMemo(() => {
    const seen = new Set<string>();
    const result: { name: string; color: string }[] = [];

    const push = (name: string, color: string) => {
      const normalized = name.trim();
      if (!normalized) return;
      const key = normalized.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      result.push({ name: normalized, color });
    };

    types.forEach((item) => push(item.name, item.color));
    entries.forEach((entry) => {
      const typeName = entry.type?.trim();
      if (!typeName) return;
      const key = typeName.toLowerCase();
      if (seen.has(key)) return;
      push(typeName, tokens.colors.textMuted);
    });

    return result;
  }, [types, entries]);

  useEffect(() => {
    if (filterType === 'All') return;
    const exists = typeFilters.some((t) => t.name.toLowerCase() === filterType.toLowerCase());
    if (!exists) setFilterType('All');
  }, [filterType, setFilterType, typeFilters]);

  const filtered = useMemo(() => {
    const text = q.trim().toLowerCase();
    return entries.filter(e => {
      if (filterType !== 'All' && e.type.toLowerCase() !== filterType.toLowerCase()) return false;
      if ((fromDate || toDate) && !inRange(e.date, fromDate || undefined, toDate || undefined)) return false;
      if (text) {
        const hay = `${e.type} ${e.description || ''}`.toLowerCase();
        if (!hay.includes(text)) return false;
      }
      return true;
    });
  }, [entries, filterType, q, fromDate, toDate]);

  const total = useMemo(
    () => filtered.reduce((acc, cur) => acc + (Number(cur.amount) || 0), 0),
    [filtered]
  );

  const confirmClearAll = () => {
    if (confirming) return;
    setConfirming(true);
    Alert.alert('Clear all entries?', 'This will delete all saved costs.', [
      { text: 'Cancel', style: 'cancel', onPress: () => setConfirming(false) },
      { text: 'Delete', style: 'destructive', onPress: () => { clearAll(); setConfirming(false); } }
    ]);
  };

  const dateInputStyle = {
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: 10,
    padding: 10,
    flex: 1,
  } as const;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tokens.colors.bg }}>
      <View style={{ padding: 16, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 22, fontWeight: '700' }}>Construction Costs</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable
              onPress={() => router.push('/summary')}
              style={{ paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, backgroundColor: tokens.colors.pill }}
            >
              <Text style={{ color: tokens.colors.primary, fontWeight: '600' }}>Summary</Text>
            </Pressable>
            <Pressable
              onPress={() => router.push('/types')}
              style={{ paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, backgroundColor: tokens.colors.pill }}
            >
              <Text style={{ color: tokens.colors.primary, fontWeight: '600' }}>Manage Types</Text>
            </Pressable>
          </View>
        </View>

        {/* Type filter */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Pressable
            onPress={() => setFilterType('All')}
            style={{
              paddingVertical: 6,
              paddingHorizontal: 12,
              borderRadius: 20,
              backgroundColor: filterType === 'All' ? tokens.colors.primary : tokens.colors.pill,
            }}
          >
            <Text style={{ color: filterType === 'All' ? 'white' : tokens.colors.textMuted }}>All</Text>
          </Pressable>
          {typeFilters.map(({ name, color }) => {
            const isSelected = filterType.toLowerCase() === name.toLowerCase();
            return (
              <Pressable
                key={name}
                onPress={() => setFilterType(name)}
                style={{
                  paddingVertical: 6,
                  paddingHorizontal: 12,
                  borderRadius: 20,
                  backgroundColor: isSelected ? tokens.colors.primary : tokens.colors.pill,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 4,
                      marginRight: 6,
                      backgroundColor: color,
                    }}
                  />
                  <Text style={{ color: isSelected ? 'white' : tokens.colors.textMuted }}>{name}</Text>
                </View>
              </Pressable>
            );
          })}
          {entries.length > 0 && (
            <Pressable onPress={confirmClearAll} style={{ marginLeft: 'auto' }}>
              <Text style={{ color: tokens.colors.danger, fontWeight: '700' }}>Clear All</Text>
            </Pressable>
          )}
        </View>

        {/* NEW: Search + Date range */}
        <View style={{ gap: 10 }}>
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search (type/description)"
            autoCapitalize="none"
            style={{ borderWidth: 1, borderColor: tokens.colors.border, borderRadius: 10, padding: 10 }}
          />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TextInput
              value={fromDate}
              onChangeText={setFromDate}
              placeholder="From (YYYY-MM-DD)"
              autoCapitalize="none"
              style={dateInputStyle}
            />
            <TextInput
              value={toDate}
              onChangeText={setToDate}
              placeholder="To (YYYY-MM-DD)"
              autoCapitalize="none"
              style={dateInputStyle}
            />
          </View>
          {(fromDate && !isISODate(fromDate)) && (
            <Text style={{ color: tokens.colors.danger, marginTop: -6 }}>Use format YYYY-MM-DD</Text>
          )}
          {(toDate && !isISODate(toDate)) && (
            <Text style={{ color: tokens.colors.danger, marginTop: -6 }}>Use format YYYY-MM-DD</Text>
          )}
        </View>

        {/* Total + Add */}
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
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CostItemCard item={item} onPress={() => router.push({ pathname: '/edit', params: { id: item.id } })} />
        )}
        ListEmptyComponent={<EmptyState />}
      />
    </SafeAreaView>
  );
}
