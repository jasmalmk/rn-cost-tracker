import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { COLOR_PALETTE, PROTECTED_TYPE, TypeItem, useTypeStore } from '../store/useTypeStore';
import { tokens } from '../theme/tokens';

export default function TypeManagerScreen() {
  const router = useRouter();
  const { types, addType, renameType, deleteType, setTypeColor } = useTypeStore();
  const [newType, setNewType] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState('');
  const [colorPicker, setColorPicker] = useState<string | null>(null);
  const [colorInputs, setColorInputs] = useState<Record<string, string>>({});

  const startRename = (type: string) => {
    setEditing(type);
    setEditingValue(type);
    setColorPicker(null);
  };

  const handleRename = (type: string) => {
    if (!editing) return;
    if (!renameType(type, editingValue)) {
      Alert.alert('Unable to rename', `Make sure the name is unique and not "${PROTECTED_TYPE}".`);
      return;
    }
    setEditing(null);
    setEditingValue('');
    setColorInputs({});
  };

  const handleDelete = (type: TypeItem) => {
    Alert.alert('Delete type?', `Entries using "${type.name}" will move to ${PROTECTED_TYPE}.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          if (!deleteType(type.name)) {
            Alert.alert('Unable to delete', 'This type may be protected or missing.');
            return;
          }
          setColorInputs((prev) => {
            const next = { ...prev };
            delete next[type.name];
            return next;
          });
        },
      },
    ]);
  };

  const handleAdd = () => {
    if (!addType(newType)) {
      Alert.alert('Unable to add', `Type must be unique, non-empty, and not ${PROTECTED_TYPE}.`);
      return;
    }
    setNewType('');
  };

  const toggleColorPicker = (type: TypeItem) => {
    if (type.name === PROTECTED_TYPE) return;
    setColorPicker((prev) => {
      const next = prev === type.name ? null : type.name;
      if (next === type.name) {
        setColorInputs((inputs) => ({ ...inputs, [type.name]: inputs[type.name] ?? type.color }));
      }
      return next;
    });
  };

  const handlePaletteSelect = (type: TypeItem, color: string) => {
    if (!setTypeColor(type.name, color)) {
      Alert.alert('Invalid color', 'Enter a valid hex value like #1A2B3C.');
      return;
    }
    setColorInputs((prev) => ({ ...prev, [type.name]: color.toUpperCase() }));
    setColorPicker(null);
  };

  const handleApplyCustomColor = (type: TypeItem) => {
    const input = colorInputs[type.name] ?? type.color;
    if (!setTypeColor(type.name, input)) {
      Alert.alert('Invalid color', 'Use a valid hex code like #1A2B3C.');
      return;
    }
    const trimmed = input.trim();
    const formatted = trimmed.startsWith('#') ? trimmed.toUpperCase() : `#${trimmed.toUpperCase()}`;
    setColorInputs((prev) => ({ ...prev, [type.name]: formatted }));
    setColorPicker(null);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tokens.colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable onPress={() => router.back()} style={{ paddingVertical: 6, paddingHorizontal: 8 }}>
            <Text style={{ color: tokens.colors.primary, fontWeight: '600' }}>Back</Text>
          </Pressable>
          <Text style={{ fontSize: 22, fontWeight: '700' }}>Manage Types</Text>
          <View style={{ width: 48 }} />
        </View>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextInput
            value={newType}
            onChangeText={setNewType}
            placeholder="New type name"
            autoCapitalize="words"
            style={{
              flex: 1,
              borderWidth: 1,
              borderColor: tokens.colors.border,
              borderRadius: 10,
              padding: 10,
            }}
          />
          <Pressable
            onPress={handleAdd}
            style={{
              backgroundColor: tokens.colors.primary,
              paddingHorizontal: 16,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 10,
            }}
          >
            <Text style={{ color: 'white', fontWeight: '700' }}>Add</Text>
          </Pressable>
        </View>

        <View style={{ gap: 12 }}>
          {types.map((type) => {
            const isProtected = type.name === PROTECTED_TYPE;
            const isEditing = editing === type.name;
            const pickerOpen = colorPicker === type.name;
            const paletteOptions = Array.from(new Set([type.color, ...COLOR_PALETTE]));
            return (
              <View key={type.name} style={{ gap: 8 }}>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    borderWidth: 1,
                    borderColor: tokens.colors.border,
                    borderRadius: 10,
                    padding: 12,
                    backgroundColor: 'white',
                  }}
                >
                  <Pressable
                    disabled={isProtected}
                    onPress={() => toggleColorPicker(type)}
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: 9,
                      marginRight: 12,
                      borderWidth: 1,
                      borderColor: tokens.colors.border,
                      backgroundColor: type.color,
                      opacity: isProtected ? 0.6 : 1,
                    }}
                  />
                  {isEditing ? (
                    <TextInput
                      value={editingValue}
                      onChangeText={setEditingValue}
                      autoFocus
                      style={{ flex: 1 }}
                    />
                  ) : (
                    <Text style={{ flex: 1, fontSize: 16, fontWeight: '600' }}>{type.name}</Text>
                  )}
                  {isProtected ? (
                    <Text style={{ color: tokens.colors.textMuted }}>Protected</Text>
                  ) : isEditing ? (
                    <View style={{ flexDirection: 'row' }}>
                      <Pressable onPress={() => { setEditing(null); setEditingValue(''); }} style={{ marginRight: 12 }}>
                        <Text style={{ color: tokens.colors.textMuted }}>Cancel</Text>
                      </Pressable>
                      <Pressable onPress={() => handleRename(type.name)}>
                        <Text style={{ color: tokens.colors.primary, fontWeight: '600' }}>Save</Text>
                      </Pressable>
                    </View>
                  ) : (
                    <View style={{ flexDirection: 'row' }}>
                      <Pressable onPress={() => startRename(type.name)} style={{ marginRight: 12 }}>
                        <Text style={{ color: tokens.colors.primary, fontWeight: '600' }}>Rename</Text>
                      </Pressable>
                      <Pressable onPress={() => handleDelete(type)}>
                        <Text style={{ color: tokens.colors.danger, fontWeight: '600' }}>Delete</Text>
                      </Pressable>
                    </View>
                  )}
                </View>

                {!isProtected && pickerOpen && (
                  <View style={styles.pickerCard}>
                    <Text style={{ marginBottom: 8, color: tokens.colors.textMuted }}>Pick a color</Text>
                    <View style={styles.paletteRow}>
                      {paletteOptions.map((color) => {
                        const currentValue = colorInputs[type.name] ?? type.color;
                        const selected = currentValue.trim().toUpperCase() === color.toUpperCase();
                        return (
                          <Pressable
                            key={color}
                            onPress={() => handlePaletteSelect(type, color)}
                            style={[
                              styles.paletteSwatch,
                              {
                                borderColor: selected ? tokens.colors.primary : tokens.colors.border,
                                borderWidth: selected ? 2 : 1,
                                backgroundColor: color,
                              },
                            ]}
                          />
                        );
                      })}
                    </View>
                    <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                      <TextInput
                        value={colorInputs[type.name] ?? type.color}
                        onChangeText={(value) => setColorInputs((prev) => ({ ...prev, [type.name]: value }))}
                        autoCapitalize="characters"
                        autoCorrect={false}
                        placeholder="#1A2B3C"
                        style={styles.colorInput}
                      />
                      <Pressable onPress={() => handleApplyCustomColor(type)} style={styles.applyButton}>
                        <Text style={{ color: 'white', fontWeight: '600' }}>Apply</Text>
                      </Pressable>
                    </View>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pickerCard: {
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: 10,
    padding: 12,
    backgroundColor: 'white',
  },
  paletteRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  paletteSwatch: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 10,
    marginBottom: 10,
  },
  colorInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'white',
  },
  applyButton: {
    backgroundColor: tokens.colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    justifyContent: 'center',
    borderRadius: 8,
  },
});
