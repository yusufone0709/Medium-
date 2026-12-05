// Admin panel API (faqat server rejimida ishlaydi)
import { http } from './api';
import type { Localized } from '../i18n';
import type { Category, Order, OrderStatus, Product, ShopInfo } from './types';
import type { Banner } from './banners';

export interface AdminOrder extends Order {
  next: OrderStatus[];
  user: { firstName: string; username?: string; telegramId: string };
  paymentStatus: string;
}
export interface AdminProduct extends Product { isActive: boolean }
export interface AdminCategory extends Category { sort: number; isActive: boolean; productCount: number }
export interface AdminBanner extends Banner { id: number; sort: number; isActive: boolean }
export interface Stats { newOrders: number; todayOrders: number; todayRevenue: number; lowStock: number }

export interface ProductInput {
  name: Localized;
  description: Localized;
  composition: Localized;
  categoryId: string;
  price: number;
  oldPrice: number | null;
  isNew: boolean;
  isActive: boolean;
  sizes: string[];
  colors: { id?: string; name: Localized; hex: string; images: string[]; stock: Record<string, number> }[];
}

const json = (method: string, body: unknown) => ({ method, body: JSON.stringify(body) });
const qs = (o: Record<string, string | number | undefined>) =>
  '?' + new URLSearchParams(Object.entries(o).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => [k, String(v)])).toString();

export const admin = {
  stats: () => http<Stats>('/admin/stats'),
  orders: (q: { status?: string; active?: string; search?: string; page?: number }) =>
    http<{ items: AdminOrder[]; total: number; pages: number }>('/admin/orders' + qs(q)),
  order: (id: number) => http<AdminOrder>(`/admin/orders/${id}`),
  setStatus: (id: number, status: OrderStatus, trackNumber?: string) => http<AdminOrder>(`/admin/orders/${id}/status`, json('POST', { status, trackNumber })),

  products: () => http<AdminProduct[]>('/admin/products'),
  product: (id: string) => http<AdminProduct>(`/admin/products/${id}`),
  createProduct: (p: ProductInput) => http<AdminProduct>('/admin/products', json('POST', p)),
  updateProduct: (id: string, p: ProductInput) => http<AdminProduct>(`/admin/products/${id}`, json('PUT', p)),
  deleteProduct: (id: string) => http(`/admin/products/${id}`, { method: 'DELETE' }),
  setStock: (id: string, stock: Record<string, number>) => http<AdminProduct>(`/admin/products/${id}/stock`, json('PUT', { stock })),

  categories: () => http<AdminCategory[]>('/admin/categories'),
  createCategory: (c: { name: Localized }) => http<Category>('/admin/categories', json('POST', c)),
  updateCategory: (id: string, c: { name: Localized; image?: string | null; isActive?: boolean; sort?: number }) => http(`/admin/categories/${id}`, json('PUT', c)),
  deleteCategory: (id: string) => http(`/admin/categories/${id}`, { method: 'DELETE' }),

  banners: () => http<AdminBanner[]>('/admin/banners'),
  createBanner: (b: Omit<AdminBanner, 'id'>) => http('/admin/banners', json('POST', b)),
  updateBanner: (id: number, b: Omit<AdminBanner, 'id'>) => http(`/admin/banners/${id}`, json('PUT', b)),
  deleteBanner: (id: number) => http(`/admin/banners/${id}`, { method: 'DELETE' }),

  saveShop: (s: ShopInfo) => http<ShopInfo>('/admin/settings/shop', json('PUT', s)),

  upload: async (file: File) => {
    const fd = new FormData();
    fd.append('file', await shrinkImage(file));
    return http<{ url: string }>('/admin/upload', { method: 'POST', body: fd });
  },
};

/**
 * Telefon suratlari 5–15 MB bo'lishi mumkin. Serverga yuborishdan oldin kichraytiramiz
 * (eng uzun tomoni 2000px, JPEG) — tezroq yuklanadi va hosting cheklovlariga (4.5 MB) sig'adi.
 */
async function shrinkImage(file: File, max = 2000): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 1.5 * 1024 * 1024) {
      bmp.close();
      return file;
    }
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.88));
    return blob ?? file;
  } catch {
    return file; // brauzer o'qiy olmasa — asl faylni yuboramiz, server o'zi tekshiradi
  }
}
