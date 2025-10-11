import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { uuid } from '../lib/uuid';
import { CostEntry } from '../types';
import { normalizeMonth, toMonthKey } from '../lib/date';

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

export type MonthTypeSummary = {
  type: string;
  total: number;
  count: number;
};

type Selectors = {
  selectMonthTotal: (month: string) => number;
  selectMonthByType: (month: string) => MonthTypeSummary[];
};

const monthTotalCache = new Map<string, number>();
const monthByTypeCache = new Map<string, MonthTypeSummary[]>();

const invalidateMonthlyCaches = () => {
  monthTotalCache.clear();
  monthByTypeCache.clear();
};

const computeMonthEntries = (entries: CostEntry[], month: string) => {
  const key = normalizeMonth(month);
  if (!key) return [] as CostEntry[];
  return entries.filter((entry) => toMonthKey(entry.date) === key);
};

const computeMonthBreakdown = (entries: CostEntry[], month: string): MonthTypeSummary[] => {
  const monthEntries = computeMonthEntries(entries, month);
  if (!monthEntries.length) return [];
  const map = new Map<string, { total: number; count: number }>();
  monthEntries.forEach((entry) => {
    const key = entry.type.trim() || 'Unknown';
    const current = map.get(key) || { total: 0, count: 0 };
    current.total += Number(entry.amount) || 0;
    current.count += 1;
    map.set(key, current);
  });
  return Array.from(map.entries())
    .map(([type, stats]) => ({ type, total: stats.total, count: stats.count }))
    .sort((a, b) => b.total - a.total || a.type.localeCompare(b.type));
};

export const useCostStore = create<State & Actions & Selectors>()(
  persist(
    (set, get) => ({
      entries: [],
      filterType: 'All',
      add: (input) => set((s) => {
        invalidateMonthlyCaches();
        return { entries: [{ id: uuid(), ...input }, ...s.entries] };
      }),
      update: (id, patch) => set((s) => {
        invalidateMonthlyCaches();
        return { entries: s.entries.map(e => (e.id === id ? { ...e, ...patch } : e)) };
      }),
      remove: (id) => set((s) => {
        invalidateMonthlyCaches();
        return { entries: s.entries.filter(e => e.id !== id) };
      }),
      clearAll: () => set(() => {
        invalidateMonthlyCaches();
        return { entries: [] };
      }),
      setFilterType: (t) => set({ filterType: t }),
      reassignType: (oldType, newType) => set((s) => {
        if (!oldType || oldType === newType) return {};
        invalidateMonthlyCaches();
        return {
          entries: s.entries.map((entry) =>
            entry.type === oldType ? { ...entry, type: newType } : entry
          ),
        };
      }),
      selectMonthTotal: (month) => {
        const key = normalizeMonth(month);
        if (!key) return 0;
        if (monthTotalCache.has(key)) return monthTotalCache.get(key)!;
        const total = computeMonthEntries(get().entries, key)
          .reduce((sum, entry) => sum + (Number(entry.amount) || 0), 0);
        monthTotalCache.set(key, total);
        return total;
      },
      selectMonthByType: (month) => {
        const key = normalizeMonth(month);
        if (!key) return [];
        if (monthByTypeCache.has(key)) return monthByTypeCache.get(key)!;
        const summary = computeMonthBreakdown(get().entries, key);
        monthByTypeCache.set(key, summary);
        return summary;
      },
    }),
    { name: 'cost-entries-v1', storage: createJSONStorage(() => AsyncStorage) }
  )
);
