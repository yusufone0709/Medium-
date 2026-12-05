import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartLine {
  productId: string;
  colorId: string;
  size: string;
  qty: number;
}

const same = (a: CartLine, b: Pick<CartLine, 'productId' | 'colorId' | 'size'>) =>
  a.productId === b.productId && a.colorId === b.colorId && a.size === b.size;

interface CartState {
  lines: CartLine[];
  add: (l: Omit<CartLine, 'qty'>, qty?: number) => void;
  setQty: (l: Omit<CartLine, 'qty'>, qty: number) => void;
  remove: (l: Omit<CartLine, 'qty'>) => void;
  clear: () => void;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (l, qty = 1) =>
        set((s) =>
          s.lines.some((x) => same(x, l))
            ? { lines: s.lines.map((x) => (same(x, l) ? { ...x, qty: x.qty + qty } : x)) }
            : { lines: [...s.lines, { ...l, qty }] },
        ),
      setQty: (l, qty) => set((s) => ({ lines: s.lines.map((x) => (same(x, l) ? { ...x, qty: Math.max(1, qty) } : x)) })),
      remove: (l) => set((s) => ({ lines: s.lines.filter((x) => !same(x, l)) })),
      clear: () => set({ lines: [] }),
    }),
    { name: 'medium-cart' },
  ),
);

export const useCartCount = () => useCart((s) => s.lines.reduce((n, l) => n + l.qty, 0));
