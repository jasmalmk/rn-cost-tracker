import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCostStore } from '../store/useCostStore';
import { useTypeStore } from '../store/useTypeStore';
import { addMonths, currentMonth } from '../lib/date';
import { tokens } from '../theme/tokens';

const MonthNavButton = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <Pressable
    onPress={onPress}
    style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: tokens.colors.pill }}
  >
    <Text style={{ fontWeight: '600', color: tokens.colors.primary }}>{label}</Text>
  </Pressable>
);

export default function SummaryScreen() {
  const [month, setMonth] = useState(currentMonth());
  const selectMonthTotal = useCostStore((state) => state.selectMonthTotal);
  const selectMonthByType = useCostStore((state) => state.selectMonthByType);
  const entries = useCostStore((state) => state.entries);
  const types = useTypeStore((state) => state.types);

  const total = selectMonthTotal(month);
  const breakdown = selectMonthByType(month);

  const lifetimeStats = useMemo(() => {
    const totalAmount = entries.reduce((sum, entry) => sum + (Number(entry.amount) || 0), 0);
    return { count: entries.length, amount: totalAmount };
  }, [entries]);

  const typeColors = useMemo(() => {
    const map = new Map<string, string>();
    types.forEach((item) => map.set(item.name.trim().toLowerCase(), item.color));
    return map;
  }, [types]);

  const formattedMonth = month || currentMonth();

  const goPrev = () => setMonth((prev) => addMonths(prev || currentMonth(), -1));
  const goNext = () => setMonth((prev) => addMonths(prev || currentMonth(), 1));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tokens.colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <MonthNavButton label="<" onPress={goPrev} />
          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: 20, fontWeight: '700' }}>Summary</Text>
            <Text style={{ color: tokens.colors.textMuted }}>{formattedMonth}</Text>
          </View>
          <MonthNavButton label=">" onPress={goNext} />
        </View>

        <View
          style={{
            backgroundColor: 'white',
            borderRadius: 12,
            padding: 16,
            borderWidth: 1,
            borderColor: tokens.colors.border,
            gap: 6,
          }}
        >
          <Text style={{ color: tokens.colors.textMuted }}>Monthly Total</Text>
          <Text style={{ fontSize: 24, fontWeight: '800' }}>{Math.round(total).toLocaleString()}</Text>
        </View>

        <View
          style={{
            backgroundColor: 'white',
            borderRadius: 12,
            padding: 16,
            borderWidth: 1,
            borderColor: tokens.colors.border,
            gap: 12,
          }}
        >
          <Text style={{ fontSize: 16, fontWeight: '700' }}>Per Type</Text>
          {breakdown.length === 0 ? (
            <Text style={{ color: tokens.colors.textMuted }}>No entries for this month.</Text>
          ) : (
            breakdown.map((item) => {
              const color = typeColors.get(item.type.trim().toLowerCase()) ?? tokens.colors.border;
              return (
                <View key={item.type} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} />
                    <Text style={{ fontSize: 16, fontWeight: '600' }}>{item.type}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={{ fontWeight: '700' }}>{Math.round(item.total).toLocaleString()}</Text>
                    <Text style={{ color: tokens.colors.textMuted }}>{item.count} entries</Text>
                  </View>
                </View>
              );
            })
          )}
        </View>

        <View
          style={{ flexDirection: 'row', gap: 12 }}
        >
          <View
            style={{
              flex: 1,
              backgroundColor: 'white',
              borderRadius: 12,
              padding: 16,
              borderWidth: 1,
              borderColor: tokens.colors.border,
              gap: 6,
            }}
          >
            <Text style={{ color: tokens.colors.textMuted }}>Lifetime Entries</Text>
            <Text style={{ fontSize: 18, fontWeight: '700' }}>{lifetimeStats.count}</Text>
          </View>
          <View
            style={{
              flex: 1,
              backgroundColor: 'white',
              borderRadius: 12,
              padding: 16,
              borderWidth: 1,
              borderColor: tokens.colors.border,
              gap: 6,
            }}
          >
            <Text style={{ color: tokens.colors.textMuted }}>Lifetime Spend</Text>
            <Text style={{ fontSize: 18, fontWeight: '700' }}>{Math.round(lifetimeStats.amount).toLocaleString()}</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
