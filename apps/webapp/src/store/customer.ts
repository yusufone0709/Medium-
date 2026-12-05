import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** Mijozning oxirgi kiritgan ma'lumotlari — keyingi buyurtmada avtomatik to'ldiriladi */
export const useCustomer = create<{
  name: string; phone: string; region: string; district: string; branch: string;
  save: (d: Partial<{ name: string; phone: string; region: string; district: string; branch: string }>) => void;
}>()(
  persist(
    (set) => ({ name: '', phone: '', region: '', district: '', branch: '', save: (d) => set(d) }),
    { name: 'medium-customer' },
  ),
);
