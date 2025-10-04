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
