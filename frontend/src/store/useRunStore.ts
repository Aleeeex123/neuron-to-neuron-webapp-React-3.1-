import { create } from 'zustand';
import type { Run } from '../types';

interface RunStore {
  runs: Run[];
  addRun: (run: Run) => void;
  removeRun: (id: number) => void;
}

const KEY = 'runs';
const save = (runs: Run[]) => localStorage.setItem(KEY, JSON.stringify(runs));

// Хранилище сохранённых прогонов симуляции
export const useRunStore = create<RunStore>((set, get) => ({
  runs: JSON.parse(localStorage.getItem(KEY) ?? '[]') as Run[],
  addRun: (run) => {
    const runs = [run, ...get().runs];
    save(runs);
    set({ runs });
  },
  removeRun: (id) => {
    const runs = get().runs.filter((r) => r.id !== id);
    save(runs);
    set({ runs });
  },
}));