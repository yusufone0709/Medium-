// Ma'lumotlar manbai. Hozir sinov ma'lumotlaridan o'qiydi;
// 3-bosqichda shu funksiyalar ichi serverga (API) so'rov bilan almashtiriladi —
// sahifalar o'zgarmaydi.
import { categories, products } from './mock';
import type { Category, NewOrder, Order, Product } from './types';

const ORDERS_KEY = 'medium-demo-orders';

export type SortKey = 'new' | 'cheap' | 'expensive';

export async function getCategories(): Promise<Category[]> {
  return categories;
}

export async function getProducts(q: { categoryId?: string; search?: string; sort?: SortKey; sale?: boolean; isNew?: boolean } = {}): Promise<Product[]> {
  let list = products.slice();
  if (q.categoryId) list = list.filter((p) => p.categoryId === q.categoryId);
  if (q.sale) list = list.filter((p) => p.oldPrice);
  if (q.isNew) list = list.filter((p) => p.isNew);
  if (q.search) {
    const s = q.search.toLowerCase().trim();
    list = list.filter((p) => (p.name.uz + ' ' + p.name.ru).toLowerCase().includes(s));
  }
  const sort = q.sort ?? 'new';
  list.sort((a, b) =>
    sort === 'cheap' ? a.price - b.price : sort === 'expensive' ? b.price - a.price : b.createdAt.localeCompare(a.createdAt),
  );
  return list;
}

export async function getProduct(id: string): Promise<Product | undefined> {
  return products.find((p) => p.id === id);
}

function readOrders(): Order[] {
  try {
    return JSON.parse(localStorage.getItem(ORDERS_KEY) ?? '[]');
  } catch {
    return [];
  }
}

export async function createOrder(o: NewOrder): Promise<Order> {
  const all = readOrders();
  const now = new Date().toISOString();
  const order: Order = {
    ...o,
    id: 1000 + all.length + 1,
    createdAt: now,
    status: 'new',
    history: [{ status: 'new', at: now }],
    total: o.items.reduce((s, i) => s + i.price * i.qty, 0),
  };
  localStorage.setItem(ORDERS_KEY, JSON.stringify([order, ...all]));
  return order;
}

export async function getMyOrders(): Promise<Order[]> {
  return readOrders();
}

export async function getOrder(id: number): Promise<Order | undefined> {
  return readOrders().find((o) => o.id === id);
}
