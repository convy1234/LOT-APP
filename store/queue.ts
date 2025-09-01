// store/queue.ts
import { create } from 'zustand';

export type QueueItem = {
  slug: string;
  title: string;
  artist?: string;
  artwork?: string;
  audio?: string;      // optional (we can fetch when playing)
  duration_s?: number;
};

type QueueState = {
  items: QueueItem[];
  add: (it: QueueItem) => void;
  addMany: (its: QueueItem[]) => void;
  removeAt: (i: number) => void;
  clear: () => void;
  shuffle: () => void;
  count: () => number;
};

export const useQueue = create<QueueState>((set, get) => ({
  items: [],
  add: (it) => set({ items: [...get().items, it] }),
  addMany: (its) => set({ items: [...get().items, ...its] }),
  removeAt: (i) => {
    const arr = [...get().items];
    arr.splice(i, 1);
    set({ items: arr });
  },
  clear: () => set({ items: [] }),
  shuffle: () => {
    const arr = [...get().items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    set({ items: arr });
  },
  count: () => get().items.length,
}));
