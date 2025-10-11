# === RN Cost Tracker: Fill existing files with Feature 1 code ===
set -e

cat > app/_layout.tsx <<'EOF'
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
EOF

cat > app/index.tsx <<'EOF'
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
EOF

cat > app/edit.tsx <<'EOF'
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, SafeAreaView, ScrollView, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCostStore } from '../store/useCostStore';
import { tokens } from '../theme/tokens';
import { todayISO } from '../lib/date';

export default function EditScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { entries, add, update, remove } = useCostStore();

  const editing = useMemo(() => entries.find(e => e.id === id), [entries, id]);
  const [date, setDate] = useState(editing?.date ?? todayISO());
  const [type, setType] = useState(editing?.type ?? 'General');
  const [amount, setAmount] = useState(String(editing?.amount ?? ''));
  const [description, setDescription] = useState(editing?.description ?? '');

  useEffect(() => {
    if (editing) {
      setDate(editing.date);
      setType(editing.type);
      setAmount(String(editing.amount));
      setDescription(editing.description ?? '');
    }
  }, [editing?.id]);

  const onSave = () => {
    const amt = Number(amount);
    if (!date || !type.trim() || isNaN(amt)) {
      Alert.alert('Invalid input', 'Please fill all required fields correctly.');
      return;
    }
    if (editing) update(editing.id, { date, type, amount: amt, description });
    else add({ date, type, amount: amt, description });
    router.back();
  };

  const onDelete = () => {
    if (!editing) return;
    Alert.alert('Delete entry?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { remove(editing.id); router.back(); } },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tokens.colors.bg }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
          <Text style={{ fontSize: 22, fontWeight: '700' }}>{editing ? 'Edit Entry' : 'New Entry'}</Text>
          <TextInput value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" style={styles.input} />
          <TextInput value={type} onChangeText={setType} placeholder="Type (e.g. Cement)" style={styles.input} />
          <TextInput value={amount} onChangeText={setAmount} placeholder="Amount" keyboardType="numeric" style={styles.input} />
          <TextInput value={description} onChangeText={setDescription} placeholder="Description" style={styles.input} multiline />
          <Pressable onPress={onSave} style={styles.buttonPrimary}><Text style={styles.buttonText}>{editing ? 'Save' : 'Add'}</Text></Pressable>
          {editing && <Pressable onPress={onDelete} style={styles.buttonDanger}><Text style={styles.buttonText}>Delete</Text></Pressable>}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = {
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10 },
  buttonPrimary: { backgroundColor: '#2563EB', padding: 12, borderRadius: 8, alignItems: 'center' },
  buttonDanger: { backgroundColor: '#EF4444', padding: 12, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: 'white', fontWeight: '700' },
};
EOF

cat > lib/date.ts <<'EOF'
export const todayISO = () => new Date().toISOString().slice(0, 10);
EOF

cat > lib/uuid.ts <<'EOF'
export const uuid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
EOF

cat > types/index.ts <<'EOF'
export type CostEntry = {
  id: string;
  date: string;
  type: string;
  amount: number;
  description?: string;
};
EOF

cat > theme/tokens.ts <<'EOF'
export const tokens = {
  colors: {
    bg: '#F7F7F8',
    primary: '#2563EB',
    pill: '#EFF1F5',
    border: '#E5E7EB',
    textMuted: '#6B7280',
    danger: '#EF4444',
  },
};
EOF

cat > store/useCostStore.ts <<'EOF'
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { uuid } from '../lib/uuid';
import { CostEntry } from '../types';

type State = {
  entries: CostEntry[];
  filterType: string;
};

type Actions = {
  add: (input: Omit<CostEntry, 'id'>) => void;
  update: (id: string, patch: Partial<Omit<CostEntry, 'id'>>) => void;
  remove: (id: string) => void;
  clearAll: () => void;
  setFilterType: (t: string) => void;
};

export const useCostStore = create<State & Actions>()(
  persist(
    (set) => ({
      entries: [],
      filterType: 'All',
      add: (input) => set((s) => ({ entries: [{ id: uuid(), ...input }, ...s.entries] })),
      update: (id, patch) => set((s) => ({ entries: s.entries.map(e => (e.id === id ? { ...e, ...patch } : e)) })),
      remove: (id) => set((s) => ({ entries: s.entries.filter(e => e.id !== id) })),
      clearAll: () => set({ entries: [] }),
      setFilterType: (t) => set({ filterType: t }),
    }),
    { name: 'cost-entries-v1', storage: createJSONStorage(() => AsyncStorage) }
  )
);
EOF

cat > components/CostItemCard.tsx <<'EOF'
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
EOF

cat > components/EmptyState.tsx <<'EOF'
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
EOF

echo "✅ All feature 1 file contents written!"
echo "Next:"
echo "1) Enable Expo Router in app.json & package.json"
echo "2) Install deps:"
echo "   npx expo install expo-router react-native-safe-area-context react-native-screens"
echo "   npm i zustand @react-native-async-storage/async-storage zod"
echo "3) Run with: npx expo start"

