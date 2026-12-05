import type { Localized } from '../i18n';

export interface Category {
  id: string;
  name: Localized;
  image?: string;
}

export interface ProductColor {
  id: string;
  name: Localized;
  hex: string;
  images: string[];
}

export interface Product {
  id: string;
  name: Localized;
  description: Localized;
  composition: Localized;
  categoryId: string;
  price: number;
  oldPrice?: number;
  isNew?: boolean;
  createdAt: string;
  colors: ProductColor[];
  sizes: string[];
  /** Ombor: `${colorId}|${size}` → dona */
  stock: Record<string, number>;
}

export const stockKey = (colorId: string, size: string) => `${colorId}|${size}`;

export type DeliveryType = 'bts' | 'pickup';
export type PaymentType = 'on_receive' | 'payme' | 'click';
export type OrderStatus = 'new' | 'confirmed' | 'preparing' | 'shipped' | 'ready' | 'delivered' | 'received' | 'cancelled';

export interface OrderItem {
  productId: string;
  name: Localized;
  colorName: Localized;
  size: string;
  image: string;
  price: number;
  qty: number;
}

export interface Order {
  id: number;
  createdAt: string;
  status: OrderStatus;
  history: { status: OrderStatus; at: string }[];
  customer: { name: string; phone: string };
  delivery: { type: DeliveryType; region?: string; district?: string; branch?: string; trackNumber?: string };
  payment: PaymentType;
  comment?: string;
  items: OrderItem[];
  total: number;
}

export interface NewOrderLine {
  productId: string;
  colorId: string;
  size: string;
  qty: number;
}

export interface NewOrder {
  customer: Order['customer'];
  delivery: Order['delivery'];
  payment: PaymentType;
  comment?: string;
  items: NewOrderLine[];
}

export interface ShopInfo {
  pickupPoint: { uz: string; ru: string };
  address: { uz: string; ru: string };
  hours: { uz: string; ru: string };
  phone: string;
}
