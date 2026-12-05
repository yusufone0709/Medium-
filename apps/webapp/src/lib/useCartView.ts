import { getProducts } from '../data/api';
import { stockKey, type NewOrderLine, type OrderItem, type Product } from '../data/types';
import { useCart, type CartLine } from '../store/cart';
import { useAsync } from './useAsync';

export interface CartRow extends CartLine {
  product: Product;
  stock: number;
  item: OrderItem;
}

/** Savatcha qatorlarini mahsulot ma'lumotlari bilan birlashtiradi */
export function useCartView() {
  const lines = useCart((s) => s.lines);
  const idsKey = [...new Set(lines.map((l) => l.productId))].sort().join(',');
  const all = useAsync(() => getProducts({ ids: idsKey ? idsKey.split(',') : [] }), [idsKey]);
  const rows: CartRow[] = [];
  for (const l of lines) {
    const product = all.data?.find((p) => p.id === l.productId);
    const color = product?.colors.find((c) => c.id === l.colorId);
    if (!product || !color) continue;
    rows.push({
      ...l,
      product,
      stock: product.stock[stockKey(l.colorId, l.size)] ?? 0,
      item: { productId: product.id, name: product.name, colorName: color.name, size: l.size, image: color.images[0], price: product.price, qty: l.qty },
    });
  }
  const total = rows.reduce((s, r) => s + r.product.price * r.qty, 0);
  const count = rows.reduce((s, r) => s + r.qty, 0);
  const orderLines: NewOrderLine[] = rows.map((r) => ({ productId: r.productId, colorId: r.colorId, size: r.size, qty: r.qty }));
  return { rows, total, count, orderLines, loading: all.loading && !all.data };
}
