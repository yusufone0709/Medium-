import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useFavorites = create<{ ids: string[]; toggle: (id: string) => void }>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (id) => set((s) => ({ ids: s.ids.includes(id) ? s.ids.filter((x) => x !== id) : [id, ...s.ids] })),
    }),
    { name: 'medium-favorites' },
  ),
);
