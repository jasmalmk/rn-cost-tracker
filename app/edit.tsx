import React, { useEffect, useMemo, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCostStore } from '../store/useCostStore';
import { useTypeStore } from '../store/useTypeStore';
import { tokens } from '../theme/tokens';
import { todayISO } from '../lib/date';

export default function EditScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { entries, add, update, remove } = useCostStore();
  const types = useTypeStore((state) => state.types);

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
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {types.map(({ name, color }) => {
              const selected = name === type;
              return (
                <Pressable
                  key={name}
                  onPress={() => setType(name)}
                  style={{
                    paddingVertical: 6,
                    paddingHorizontal: 12,
                    borderRadius: 20,
                    backgroundColor: selected ? tokens.colors.primary : tokens.colors.pill,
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
                    <Text style={{ color: selected ? 'white' : tokens.colors.textMuted }}>{name}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
          <TextInput value={amount} onChangeText={setAmount} placeholder="Amount" keyboardType="numeric" style={styles.input} />
          <TextInput value={description} onChangeText={setDescription} placeholder="Description" style={styles.input} multiline />
          <Pressable onPress={onSave} style={styles.buttonPrimary}><Text style={styles.buttonText}>{editing ? 'Save' : 'Add'}</Text></Pressable>
          {editing && <Pressable onPress={onDelete} style={styles.buttonDanger}><Text style={styles.buttonText}>Delete</Text></Pressable>}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1, borderColor: tokens.colors.border, borderRadius: 8, padding: 10, backgroundColor: 'white' },
  buttonPrimary: { backgroundColor: tokens.colors.primary, padding: 12, borderRadius: 8, alignItems: 'center' },
  buttonDanger: { backgroundColor: tokens.colors.danger, padding: 12, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: 'white', fontWeight: '700' },
});
