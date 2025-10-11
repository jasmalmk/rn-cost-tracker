import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCostStore } from './useCostStore';

export type TypeItem = {
  name: string;
  color: string;
};

export const PROTECTED_TYPE = 'General';

export const COLOR_PALETTE = [
  '#2563EB',
  '#0EA5E9',
  '#22C55E',
  '#F59E0B',
  '#F97316',
  '#EC4899',
  '#8B5CF6',
  '#14B8A6',
  '#F43F5E',
  '#6B7280',
] as const;

const AVAILABLE_COLORS = COLOR_PALETTE.slice(1);
const DEFAULT_TYPE_NAMES = ['General', 'Cement', 'Steel', 'Labor', 'Transport'] as const;

export const DEFAULT_TYPES: TypeItem[] = DEFAULT_TYPE_NAMES.map((name, index) => {
  if (name === PROTECTED_TYPE) {
    return { name, color: COLOR_PALETTE[0] };
  }
  const paletteIndex = (index - 1) % AVAILABLE_COLORS.length;
  const color = AVAILABLE_COLORS[paletteIndex >= 0 ? paletteIndex : 0] ?? COLOR_PALETTE[0];
  return { name, color };
});

type State = {
  types: TypeItem[];
};

type Actions = {
  addType: (name: string) => boolean;
  renameType: (from: string, to: string) => boolean;
  deleteType: (name: string) => boolean;
  setTypeColor: (name: string, color: string) => boolean;
};

const normalizeName = (value: string) => value.trim();
const toKey = (value: string) => normalizeName(value).toLowerCase();
const normalizeColor = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const prefixed = trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
  const upper = prefixed.toUpperCase();
  return /^#[0-9A-F]{6}$/.test(upper) ? upper : null;
};

const getNextColor = (used: string[]) => {
  for (const color of AVAILABLE_COLORS) {
    if (!used.includes(color)) return color;
  }
  if (AVAILABLE_COLORS.length === 0) return COLOR_PALETTE[0];
  return AVAILABLE_COLORS[used.length % AVAILABLE_COLORS.length];
};

const sanitizeTypes = (raw: unknown): TypeItem[] => {
  const seen = new Set<string>();
  const others: TypeItem[] = [];
  const used = new Set<string>(AVAILABLE_COLORS.length ? [] : [COLOR_PALETTE[0]]);
  let general: TypeItem | null = null;

  const register = (name: string, color?: string) => {
    const normalized = normalizeName(name);
    if (!normalized) return;
    const key = toKey(normalized);
    if (seen.has(key)) return;
    seen.add(key);

    if (normalized === PROTECTED_TYPE) {
      general = { name: PROTECTED_TYPE, color: COLOR_PALETTE[0] };
      return;
    }

    let resolved = color ? normalizeColor(color) : null;
    if (!resolved) {
      resolved = getNextColor(Array.from(used));
    }

    used.add(resolved);
    others.push({ name: normalized, color: resolved });
  };

  if (Array.isArray(raw)) {
    for (const entry of raw) {
      if (typeof entry === 'string') {
        register(entry);
      } else if (entry && typeof entry === 'object') {
        const name = 'name' in entry ? (entry as any).name : undefined;
        const color = 'color' in entry ? (entry as any).color : undefined;
        if (typeof name === 'string') register(name, typeof color === 'string' ? color : undefined);
      }
    }
  }

  if (!general) {
    general = { name: PROTECTED_TYPE, color: COLOR_PALETTE[0] };
  }

  return [general, ...others];
};

const findIndexByName = (types: TypeItem[], name: string) =>
  types.findIndex((item) => toKey(item.name) === toKey(name));

export const useTypeStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      types: sanitizeTypes(DEFAULT_TYPES),
      addType: (name) => {
        const nextName = normalizeName(name);
        if (!nextName || nextName === PROTECTED_TYPE) return false;
        const key = toKey(nextName);
        if (get().types.some((t) => toKey(t.name) === key)) return false;
        set((state) => {
          const usedColors = state.types
            .filter((t) => toKey(t.name) !== toKey(PROTECTED_TYPE))
            .map((t) => t.color);
          const color = getNextColor(usedColors);
          return { types: [...state.types, { name: nextName, color }] };
        });
        return true;
      },
      renameType: (from, to) => {
        const current = normalizeName(from);
        const replacement = normalizeName(to);
        if (!current || !replacement || current === PROTECTED_TYPE || replacement === PROTECTED_TYPE) return false;
        const currentKey = toKey(current);
        const nextKey = toKey(replacement);
        const { types } = get();
        const index = findIndexByName(types, current);
        if (index === -1) return false;
        if (types.some((t, i) => i !== index && toKey(t.name) === nextKey)) return false;
        const previousName = types[index].name;
        const nextTypes = [...types];
        nextTypes[index] = { ...nextTypes[index], name: replacement };
        set({ types: nextTypes });
        useCostStore.getState().reassignType(previousName, replacement);
        return true;
      },
      deleteType: (name) => {
        const target = normalizeName(name);
        if (!target || target === PROTECTED_TYPE) return false;
        const { types } = get();
        const index = findIndexByName(types, target);
        if (index === -1) return false;
        const removed = types[index];
        const nextTypes = types.filter((_, i) => i !== index);
        set({ types: nextTypes });
        useCostStore.getState().reassignType(removed.name, PROTECTED_TYPE);
        return true;
      },
      setTypeColor: (name, color) => {
        const clean = normalizeColor(color);
        if (!clean) return false;
        if (normalizeName(name) === PROTECTED_TYPE) return false;
        const { types } = get();
        const index = findIndexByName(types, name);
        if (index === -1) return false;
        if (types[index].color === clean) return true;
        const nextTypes = [...types];
        nextTypes[index] = { ...nextTypes[index], color: clean };
        set({ types: nextTypes });
        return true;
      },
    }),
    {
      name: 'cost-types-v1',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      migrate: (persisted) => {
        if (!persisted || typeof persisted !== 'object') return persisted;
        if (!Array.isArray((persisted as any).types)) return persisted;
        return { ...persisted, types: sanitizeTypes((persisted as any).types) };
      },
    }
  )
);
