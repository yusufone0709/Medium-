// Ma'lumotlar manbai.
// VITE_API_URL berilgan bo'lsa — haqiqiy server (PostgreSQL) bilan ishlaydi,
// berilmagan bo'lsa — dizaynni ko'rish uchun sinov ma'lumotlari (mock) bilan.
import { banners as mockBanners, type Banner } from './banners';
import { categories, products } from './mock';
import { stockKey, type Category, type NewOrder, type Order, type Product, type ShopInfo } from './types';
import { SHOP } from '../config';
import { tg } from '../lib/telegram';

export type SortKey = 'new' | 'cheap' | 'expensive';
export interface ProductQuery {
  categoryId?: string;
  search?: string;
  sort?: SortKey;
  sale?: boolean;
  isNew?: boolean;
  ids?: string[];
}

export class ApiError extends Error {
  constructor(public status: number, public code: string, public data?: unknown) {
    super(code);
  }
}

const API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '');
export const USING_MOCK = !API_URL;

// ---------- Haqiqiy server ----------

function devUserId() {
  // Telegram'siz (brauzerda) sinash uchun doimiy test foydalanuvchi
  let id = localStorage.getItem('medium-dev-user');
  if (!id) {
    id = String(100000 + Math.floor(Math.random() * 900000));
    localStorage.setItem('medium-dev-user', id);
  }
  return id;
}

export async function http<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { ...(typeof init.body === 'string' ? { 'Content-Type': 'application/json' } : {}) };
  if (tg?.initData) headers.Authorization = `tma ${tg.initData}`;
  else if (import.meta.env.DEV) headers['x-dev-user-id'] = devUserId();
  const res = await fetch(`${API_URL}/api${path}`, { ...init, headers: { ...headers, ...(init.headers as object) } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data?.error ?? 'HTTP_' + res.status, data);
  return data as T;
}

const qs = (q: Record<string, string | boolean | undefined>) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(q)) if (v !== undefined && v !== '' && v !== false) p.set(k, String(v));
  const s = p.toString();
  return s ? '?' + s : '';
};

export interface Me { id: number; firstName: string; phone?: string; isAdmin: boolean }

/** Serverda saqlangan rasm manzilini to'liq manzilga aylantiradi */
export function img(src?: string) {
  if (!src) return '';
  return src.startsWith('/uploads/') && API_URL ? API_URL + src : src;
}

const server = {
  getMe: () => http<Me>('/me').catch(() => null),
  getCategories: () => http<Category[]>('/categories'),
  getBanners: () => http<Banner[]>('/banners'),
  getShop: () => http<ShopInfo>('/settings/shop'),
  getProducts: (q: ProductQuery = {}) => {
    if (q.ids && q.ids.length === 0) return Promise.resolve([] as Product[]);
    return http<Product[]>('/products' + qs({ ...q, ids: q.ids?.join(',') }));
  },
  getProduct: (id: string) =>
    http<Product>(`/products/${encodeURIComponent(id)}`).catch((e) => {
      if (e instanceof ApiError && e.status === 404) return undefined;
      throw e;
    }),
  createOrder: (o: NewOrder) => http<Order>('/orders', { method: 'POST', body: JSON.stringify(o) }),
  getMyOrders: () => http<Order[]>('/orders/my'),
  getOrder: (id: number) =>
    http<Order>(`/orders/${id}`).catch((e) => {
      if (e instanceof ApiError && e.status === 404) return undefined;
      throw e;
    }),
};

// ---------- Sinov ma'lumotlari (mock) ----------

const ORDERS_KEY = 'medium-demo-orders';
const readOrders = (): Order[] => {
  try {
    return JSON.parse(localStorage.getItem(ORDERS_KEY) ?? '[]');
  } catch {
    return [];
  }
};

const mock = {
  getMe: async (): Promise<Me | null> => null,
  getCategories: async () => categories,
  getBanners: async () => mockBanners,
  getShop: async (): Promise<ShopInfo> => SHOP,
  getProducts: async (q: ProductQuery = {}) => {
    let list = products.slice();
    if (q.ids) list = list.filter((p) => q.ids!.includes(p.id));
    if (q.categoryId) list = list.filter((p) => p.categoryId === q.categoryId);
    if (q.sale) list = list.filter((p) => p.oldPrice);
    if (q.isNew) list = list.filter((p) => p.isNew);
    if (q.search) {
      const s = q.search.toLowerCase().trim();
      list = list.filter((p) => (p.name.uz + ' ' + p.name.ru).toLowerCase().includes(s));
    }
    const sort = q.sort ?? 'new';
    list.sort((a, b) => (sort === 'cheap' ? a.price - b.price : sort === 'expensive' ? b.price - a.price : b.createdAt.localeCompare(a.createdAt)));
    return list;
  },
  getProduct: async (id: string) => products.find((p) => p.id === id),
  createOrder: async (o: NewOrder): Promise<Order> => {
    const all = readOrders();
    const now = new Date().toISOString();
    const items = o.items.map((l) => {
      const p = products.find((x) => x.id === l.productId)!;
      const c = p.colors.find((x) => x.id === l.colorId)!;
      if ((p.stock[stockKey(c.id, l.size)] ?? 0) < l.qty) throw new ApiError(409, 'OUT_OF_STOCK');
      return { productId: p.id, name: p.name, colorName: c.name, size: l.size, image: c.images[0], price: p.price, qty: l.qty };
    });
    const order: Order = {
      ...o,
      items,
      id: 1000 + all.length + 1,
      createdAt: now,
      status: 'new',
      history: [{ status: 'new', at: now }],
      total: items.reduce((s, i) => s + i.price * i.qty, 0),
    };
    localStorage.setItem(ORDERS_KEY, JSON.stringify([order, ...all]));
    return order;
  },
  getMyOrders: async () => readOrders(),
  getOrder: async (id: number) => readOrders().find((o) => o.id === id),
};

const impl = USING_MOCK ? mock : server;

export const getMe = impl.getMe;
export const getCategories = impl.getCategories;
export const getBanners = impl.getBanners;
export const getShop = impl.getShop;
export const getProducts = impl.getProducts;
export const getProduct = impl.getProduct;
export const createOrder = impl.createOrder;
export const getMyOrders = impl.getMyOrders;
export const getOrder = impl.getOrder;
