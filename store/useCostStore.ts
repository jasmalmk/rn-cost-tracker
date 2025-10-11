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
  reassignType: (oldType: string, newType: string) => void;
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
      reassignType: (oldType, newType) => set((s) => {
        if (!oldType || oldType === newType) return {};
        return {
          entries: s.entries.map((entry) =>
            entry.type === oldType ? { ...entry, type: newType } : entry
          ),
        };
      }),
    }),
    { name: 'cost-entries-v1', storage: createJSONStorage(() => AsyncStorage) }
  )
);
